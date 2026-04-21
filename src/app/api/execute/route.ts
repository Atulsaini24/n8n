import { db } from '@/lib/db'; // <--- MAKE SURE YOU HAVE THIS
import OpenAI from 'openai';
import * as cheerio from 'cheerio';
import { GoogleSpreadsheet } from 'google-spreadsheet';
import { JWT } from 'google-auth-library';
import { Resend } from 'resend';

// Helper for SSE Logging
const encoder = new TextEncoder();
function sendLog(controller: ReadableStreamDefaultController, log: any) {
    controller.enqueue(encoder.encode(`data: ${JSON.stringify(log)}\n\n`));
}

export async function POST(req: Request) {
    console.log("--- EXECUTION API HIT ---"); // Debug Log 1

    const stream = new ReadableStream({
        async start(controller) {
            let executionId = null;

            try {
                const body = await req.json();
                const { workflowId } = body;
                console.log("Workflow ID:", workflowId); // Debug Log 2

                if (!workflowId) throw new Error("No Workflow ID provided");

                // 1. Fetch Workflow (Safety Check)
                const workflow = await db.workflow.findUnique({ where: { id: workflowId } });

                if (!workflow) {
                    throw new Error("Workflow not found in Database");
                }

                // 2. Create Execution Record
                // We wrap this in a try-catch to ensure we don't crash if DB is busy
                try {
                    const execution = await db.execution.create({
                        data: {
                            workflowId: workflow.id,
                            status: "PENDING",
                            trigger: "MANUAL",
                            startedAt: new Date(),
                            logs: "[]"
                        }
                    });
                    executionId = execution.id;
                    console.log("Execution Created:", executionId); // Debug Log 3
                } catch (dbError) {
                    console.error("DB Create Error:", dbError);
                    // We continue even if DB logging fails, just to run the bot
                }

                // 3. Send "Connected" Signal
                sendLog(controller, { nodeId: "system", status: "INFO", message: "Starting Workflow..." });

                // 4. Parse Nodes (Handle BOTH Schema types)
                let nodes = [];
                let edges = [];

                if (workflow.nodes && Array.isArray(workflow.nodes) && workflow.nodes.length > 0) {
                    // Case A: You stored them as JSON fields directly
                    nodes = workflow.nodes as any[];
                    edges = (workflow.edges as any[]) || [];
                } else if (workflow.definition) {
                    // Case B: You stored them inside a 'definition' string
                    const def = JSON.parse(workflow.definition);
                    nodes = def.nodes || [];
                    edges = def.edges || [];
                } else if (typeof workflow.nodes === 'string') {
                    // Case C: You stored them as a stringified JSON in 'nodes' column
                    nodes = JSON.parse(workflow.nodes);
                    edges = JSON.parse(workflow.edges as string || '[]');
                }

                if (nodes.length === 0) {
                    throw new Error("Workflow is empty (No nodes found)");
                }

                // 5. Execution Loop
                const executionResults: Record<string, any> = {};
                const startNode = nodes.find((n: any) => n.data.type === 'trigger' || n.data.type === 'schedule') || nodes[0];

                if (!startNode) throw new Error("No Start Node Found");

                const queue = [startNode];
                const visited = new Set();

                while (queue.length > 0) {
                    const currentNode = queue.shift();
                    if (!currentNode || visited.has(currentNode.id)) continue;
                    visited.add(currentNode.id);

                    // LOG: Running
                    sendLog(controller, { nodeId: currentNode.id, status: "RUNNING", message: `Running ${currentNode.data.label}...` });

                    // Inputs
                    const incomingEdges = edges.filter((e: any) => e.target === currentNode.id);
                    let inputData = {};
                    incomingEdges.forEach((e: any) => {
                        if (executionResults[e.source]) {
                            inputData = { ...inputData, ...executionResults[e.source] };
                        }
                    });

                    // Logic
                    let outputData = { ...inputData };
                    const config = currentNode.data.config || {};

                    switch (currentNode.data.type) {
                        case 'scraper':
                            if (config.url) {
                                try {
                                    // 1. Fetch the HTML
                                    const res = await fetch(config.url, {
                                        headers: {
                                            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
                                        }
                                    });
                                    const html = await res.text();
                                    const $ = cheerio.load(html);

                                    // 2. Clean up the Junk (Remove menus, scripts, ads)
                                    $('script').remove();
                                    $('style').remove();
                                    $('nav').remove();
                                    $('footer').remove();
                                    $('header').remove();
                                    $('aside').remove(); // Sidebars
                                    $('.ads').remove();
                                    $('.menu').remove();

                                    // 3. Smart Selection
                                    // First, try to find an <article> tag (best for news)
                                    let content = $('article').text();

                                    // If no article tag, grab all paragraphs <p> and join them
                                    if (content.length < 100) {
                                        content = $('p').map((i, el) => $(el).text()).get().join('\n\n');
                                    }

                                    // If still empty, fallback to body but cleaned
                                    if (content.length < 100) {
                                        content = $('body').text();
                                    }

                                    // 4. Clean whitespace and Limit Length
                                    // (AI can only read so much, so we limit to ~4000 chars)
                                    const cleanText = content.replace(/\s+/g, ' ').trim().slice(0, 4000);

                                    if (cleanText.length < 50) {
                                        outputData = { ...outputData, result: "Error: Could not find main article content. This site might block bots." };
                                    } else {
                                        outputData = { ...outputData, result: cleanText };
                                    }

                                } catch (e) {
                                    outputData = { ...outputData, result: "Failed to scrape: " + config.url };
                                }
                            }
                            break;
                        case 'ai':
                            if (process.env.OPENAI_API_KEY) {
                                const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
                                const context = (inputData as any).result || JSON.stringify(inputData);
                                const completion = await openai.chat.completions.create({
                                    model: "gpt-4o-mini",
                                    messages: [{ role: "user", content: `${config.prompt || "Summarize"}: ${context}` }]
                                });
                                outputData = { ...outputData, result: completion.choices[0].message.content };
                            }
                            break;
                        case 'discord':
                            if (config.webhook) {
                                await fetch(config.webhook, {
                                    method: 'POST',
                                    headers: { 'Content-Type': 'application/json' },
                                    body: JSON.stringify({ content: ((inputData as any).result || "Done").slice(0, 1900) })
                                });
                            }
                            break;
                        case 'email':
                            if (process.env.RESEND_API_KEY) {
                                const resend = new Resend(process.env.RESEND_API_KEY);
                                await resend.emails.send({
                                    from: 'onboarding@resend.dev',
                                    to: config.toEmail || 'test@example.com',
                                    subject: config.subject || "Bot Notification",
                                    html: `<p>${(inputData as any).result || "Success"}</p>`
                                });
                            }
                            break;
                        case 'sheets':
                            const sheetId = currentNode.data.config?.sheetId;
                            if (sheetId && process.env.GOOGLE_PRIVATE_KEY) {
                                const auth = new JWT({
                                    email: process.env.GOOGLE_SERVICE_EMAIL,
                                    key: process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
                                    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
                                });
                                const doc = new GoogleSpreadsheet(sheetId, auth);
                                await doc.loadInfo();
                                const sheet = doc.sheetsByIndex[0];
                                const timestamp = new Date().toISOString();
                                const outputValue = (inputData as any).result || "Done";
                                try { await sheet.loadHeaderRow(); } catch (e) { await sheet.setHeaderRow(['Timestamp', 'Output']); }
                                await sheet.addRow({ Timestamp: timestamp, Output: outputValue });
                            }
                            break;
                    }

                    // Success
                    executionResults[currentNode.id] = outputData;
                    sendLog(controller, { nodeId: currentNode.id, status: "COMPLETED", message: "Done" });

                    // Next
                    const children = edges.filter((e: any) => e.source === currentNode.id).map((e: any) => nodes.find((n: any) => n.id === e.target));
                    queue.push(...children);
                }

                // Update DB: Success
                if (executionId) {
                    await db.execution.update({
                        where: { id: executionId },
                        data: { status: "COMPLETED", completedAt: new Date() }
                    });
                }
                sendLog(controller, { nodeId: "system", status: "DONE", message: "Workflow Completed" });

            } catch (error: any) {
                console.error("STREAM ERROR:", error);

                // Update DB: Failed
                if (executionId) {
                    try {
                        await db.execution.update({
                            where: { id: executionId },
                            data: { status: "FAILED", completedAt: new Date() }
                        });
                    } catch (e) { console.error("Could not update DB status"); }
                }

                sendLog(controller, { nodeId: "system", status: "FAILED", message: error.message || "Unknown Error" });
            } finally {
                controller.close();
            }
        }
    });

    return new Response(stream, {
        headers: {
            'Content-Type': 'text/event-stream',
            'Cache-Control': 'no-cache',
            'Connection': 'keep-alive',
        },
    });
}