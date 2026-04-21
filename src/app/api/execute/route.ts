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

// Helper to ensure URL has protocol
function normalizeUrl(url: string) {
    if (!url) return "";
    if (url.startsWith('http://') || url.startsWith('https://')) return url;
    return `https://${url}`;
}

export async function POST(req: Request) {
    console.log("--- EXECUTION API HIT ---"); // Debug Log 1

    const stream = new ReadableStream({
        async start(controller) {
            let executionId = null;

            try {
                const body = await req.json();
                const { workflowId, mock } = body;
                console.log("Workflow ID:", workflowId, "Mock:", mock); // Debug Log 2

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
                let lastExecutedNodeId = "system"; // Track for error reporting

                while (queue.length > 0) {
                    const currentNode = queue.shift();
                    if (!currentNode || visited.has(currentNode.id)) continue;
                    visited.add(currentNode.id);
                    lastExecutedNodeId = currentNode.id;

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

                    if (mock) {
                        await new Promise(r => setTimeout(r, 800)); // Simulate work
                        outputData = { ...outputData, result: `[MOCKED] Success for ${currentNode.data.type}` };
                    } else {
                        switch (currentNode.data.type) {
                            case 'scraper':
                                if (config.url) {
                                    try {
                                        // Normalize URL
                                        const targetUrl = normalizeUrl(config.url);

                                        // 1. Fetch the HTML with 10s timeout
                                        const controller = new AbortController();
                                        const timeoutId = setTimeout(() => controller.abort(), 10000);

                                        const res = await fetch(targetUrl, {
                                            headers: {
                                                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
                                            },
                                            signal: controller.signal
                                        });
                                        clearTimeout(timeoutId);

                                        if (!res.ok) {
                                            throw new Error(`Website returned error ${res.status}: ${res.statusText}`);
                                        }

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
                                            throw new Error("Could not find main article content on " + targetUrl + ". The site might be blocking bots or the layout changed.");
                                        } else {
                                            outputData = { ...outputData, result: cleanText };
                                        }

                                    } catch (e: any) {
                                        throw new Error(e.message || "Failed to scrape: " + config.url);
                                    }
                                }
                                break;
                            case 'ai':
                                if (process.env.OPENAI_API_KEY) {
                                    try {
                                        const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
                                        const context = (inputData as any).result || JSON.stringify(inputData);
                                        const completion = await openai.chat.completions.create({
                                            model: "gpt-4o-mini",
                                            messages: [{ role: "user", content: `${config.prompt || "Summarize"}: ${context}` }]
                                        });
                                        outputData = { ...outputData, result: completion.choices[0].message.content };
                                    } catch (e: any) {
                                        throw new Error("AI Execution failed: " + e.message);
                                    }
                                } else {
                                    throw new Error("Missing OPENAI_API_KEY");
                                }
                                break;
                            case 'discord':
                                if (config.webhook) {
                                    try {
                                        const controller = new AbortController();
                                        const timeoutId = setTimeout(() => controller.abort(), 5000);
                                        const res = await fetch(config.webhook, {
                                            method: 'POST',
                                            headers: { 'Content-Type': 'application/json' },
                                            body: JSON.stringify({ content: ((inputData as any).result || "Done").slice(0, 1900) }),
                                            signal: controller.signal
                                        });
                                        clearTimeout(timeoutId);
                                        if (!res.ok) throw new Error(`Discord returned HTTP ${res.status}`);
                                    } catch (e: any) {
                                        throw new Error("Discord webhook failed: " + e.message);
                                    }
                                } else {
                                    throw new Error("Discord node is missing Webhook URL");
                                }
                                break;
                            case 'email':
                                if (process.env.RESEND_API_KEY) {
                                    const resend = new Resend(process.env.RESEND_API_KEY);
                                    try {
                                        await resend.emails.send({
                                            from: 'onboarding@resend.dev',
                                            to: config.toEmail || 'test@example.com',
                                            subject: config.subject || "Bot Notification",
                                            html: `<p>${(inputData as any).result || "Success"}</p>`
                                        });
                                    } catch (e: any) {
                                        throw new Error("Resend failed to send email: " + e.message);
                                    }
                                } else {
                                    throw new Error("Missing RESEND_API_KEY");
                                }
                                break;
                            case 'sheets':
                                const sheetId = currentNode.data.config?.sheetId;
                                if (sheetId && process.env.GOOGLE_PRIVATE_KEY) {
                                    try {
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
                                    } catch (e: any) {
                                        throw new Error("Google Sheets failed: " + e.message);
                                    }
                                } else {
                                    throw new Error("Missing Google credentials or Sheet ID");
                                }
                                break;
                            case 'transform':
                                const logic = currentNode.data.config?.logic;
                                if (logic) {
                                    try {
                                        // Dynamic function to execute user logic
                                        // data: incoming result from previous node
                                        const contextData = (inputData as any).result || "";
                                        const transformFn = new Function('data', `return ${logic}`);
                                        const transformed = transformFn(contextData);
                                        outputData = { ...outputData, result: String(transformed) };
                                    } catch (e: any) {
                                        throw new Error("Transformation Logic Error: " + e.message);
                                    }
                                } else {
                                    throw new Error("Transformer node is missing logic");
                                }
                                break;
                            case 'social':
                                // Simulate a professional social media API call
                                // We add a 2.5s delay so the user can admire the "Holographic Preview"
                                await new Promise(r => setTimeout(r, 2500));
                                
                                const platform = config.platform || "Twitter";
                                const template = config.template || "Check this out: {{result}}";
                                const contextData = (inputData as any).result || "Success";
                                
                                // Replace variables in template
                                const finalPost = template.replace('{{result}}', contextData);
                                
                                // In a real app, you'd call Twitter/Instagram API here
                                outputData = { ...outputData, result: finalPost };
                                break;
                            default:
                                await new Promise(r => setTimeout(r, 300));
                                break;
                        }
                    }

                    // Success
                    executionResults[currentNode.id] = outputData;
                    let safePayload = "";
                    try { safePayload = JSON.stringify(outputData); } catch (e) { safePayload = "{ \"error\": \"Cannot stringify payload\" }"; }
                    sendLog(controller, { nodeId: currentNode.id, status: "COMPLETED", message: "Done", payload: safePayload });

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

                // Feature 1: Explicitly log the failing node context
                sendLog(controller, { nodeId: lastExecutedNodeId, status: "FAILED", message: error.message || "Unknown Error" });

                // --- FEATURE 3: AUTONOMOUS FALLBACK RECOVERY ---
                try {
                    // Search for a Discord or Email node to send the error to
                    const fallbackNode = nodes.find((n: any) => 
                        (n.data.type === 'discord' && n.data.config?.webhook) || 
                        (n.data.type === 'email' && n.data.config?.toEmail)
                    );

                    if (fallbackNode) {
                        sendLog(controller, { nodeId: "system", status: "INFO", message: "🚀 [AUTONOMOUS] Re-routing error to " + fallbackNode.data.label });
                        
                        const errorMessage = `⚠️ Workflow Failure\nNode: ${lastExecutedNodeId}\nError: ${error.message}`;
                        
                        if (fallbackNode.data.type === 'discord') {
                            await fetch(fallbackNode.data.config.webhook, {
                                method: 'POST',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({ content: errorMessage })
                            });
                        } else if (fallbackNode.data.type === 'email' && process.env.RESEND_API_KEY) {
                            const resend = new Resend(process.env.RESEND_API_KEY);
                            await resend.emails.send({
                                from: 'onboarding@resend.dev',
                                to: fallbackNode.data.config.toEmail,
                                subject: "Workflow Error Recovery",
                                html: `<p>${errorMessage}</p>`
                            });
                        }
                    }
                } catch (fallbackError) {
                    console.error("Fallback Failed:", fallbackError);
                }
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