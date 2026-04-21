import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import OpenAI from 'openai';
import * as cheerio from 'cheerio';
import { GoogleSpreadsheet } from 'google-spreadsheet';
import { JWT } from 'google-auth-library';
import { Resend } from 'resend';

const prisma = new PrismaClient();
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
const resend = new Resend(process.env.RESEND_API_KEY);

type Props = {
    params: Promise<{ workflowId: string }>
}

export async function POST(req: Request, props: Props) {
    try {
        const params = await props.params;
        const { workflowId } = params;

        let body = {};
        try { body = await req.json(); } catch (e) { }

        const workflow = await prisma.workflow.findUnique({ where: { id: workflowId } });
        if (!workflow) return NextResponse.json({ error: "Workflow not found" }, { status: 404 });

        const definition = JSON.parse(workflow.definition);
        const nodes = definition.nodes || [];
        const edges = definition.edges || [];

        const startNode = nodes.find((n: any) => n.data.type === 'webhook');
        if (!startNode) return NextResponse.json({ error: "No Webhook Trigger" }, { status: 400 });

        const logs: any[] = [];
        let currentData: any = body;
        let currentNode = startNode;

        while (currentNode) {
            logs.push({ nodeId: currentNode.id, status: 'RUNNING', message: `Running ${currentNode.data.type}...` });

            try {
                switch (currentNode.data.type) {
                    case 'webhook':
                        logs.push({ nodeId: currentNode.id, status: 'COMPLETED', output: currentData });
                        break;
                    case 'scraper':
                        const scrapeUrl = currentNode.data.config?.url;
                        if (!scrapeUrl) throw new Error("URL is required");
                        const res = await fetch(scrapeUrl);
                        const html = await res.text();
                        const $ = cheerio.load(html);
                        $('script').remove(); $('style').remove();
                        const cleanText = $('body').text().replace(/\s+/g, ' ').trim().slice(0, 3000);
                        currentData = { result: cleanText };
                        break;
                    case 'ai':
                        const prompt = currentNode.data.config?.prompt || "Summarize this.";
                        const context = currentData.result || currentData.message || JSON.stringify(currentData);
                        const completion = await openai.chat.completions.create({
                            model: "gpt-4o-mini",
                            messages: [
                                { role: "system", content: "You are a helpful automation assistant." },
                                { role: "user", content: `Context:\n${context}\n\nTask:\n${prompt}` }
                            ],
                        });
                        currentData = { result: completion.choices[0].message.content };
                        break;
                    case 'sheets':
                        let sheetId = currentNode.data.config?.sheetId;
                        if (!sheetId) throw new Error("Google Sheet ID is missing");
                        const urlMatch = sheetId.match(/\/d\/([a-zA-Z0-9-_]+)/);
                        if (urlMatch && urlMatch[1]) sheetId = urlMatch[1];
                        else sheetId = sheetId.split('/')[0].split('?')[0].split('#')[0];
                        const serviceAccountAuth = new JWT({
                            email: process.env.GOOGLE_SERVICE_EMAIL,
                            key: process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
                            scopes: ['https://www.googleapis.com/auth/spreadsheets'],
                        });
                        const doc = new GoogleSpreadsheet(sheetId, serviceAccountAuth);
                        await doc.loadInfo();
                        const sheet = doc.sheetsByIndex[0];
                        let rowData: any = (typeof currentData === 'object') ? { ...currentData } : { output: currentData };
                        rowData['timestamp'] = new Date().toISOString();
                        try { await sheet.loadHeaderRow(); } catch (e) { await sheet.setHeaderRow(Object.keys(rowData)); }
                        await sheet.addRow(rowData);
                        currentData = { message: "Row added to Sheet" };
                        break;

                    // --- EMAIL NODE (RESEND) ---
                    case 'email':
                        const toEmail = currentNode.data.config?.toEmail;
                        const subject = currentNode.data.config?.subject || "New Automation Alert";
                        const emailBody = currentData.result || currentData.message || JSON.stringify(currentData);

                        if (!toEmail) throw new Error("Target Email is missing");
                        if (!process.env.RESEND_API_KEY) throw new Error("RESEND_API_KEY is missing");

                        await resend.emails.send({
                            from: 'onboarding@resend.dev',
                            to: toEmail,
                            subject: subject,
                            html: `<p>${emailBody}</p>`
                        });
                        currentData = { message: "Email sent successfully" };
                        break;

                    case 'discord':
                        const webhookUrl = currentNode.data.config?.webhook;
                        const content = currentData.result || JSON.stringify(currentData);
                        if (webhookUrl) {
                            await fetch(webhookUrl, {
                                method: 'POST',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({ content: content.slice(0, 1900) })
                            });
                        }
                        break;
                }
                logs.push({ nodeId: currentNode.id, status: 'COMPLETED', output: "Success" });
            } catch (err: any) {
                console.error(err);
                logs.push({ nodeId: currentNode.id, status: 'FAILED', error: err.message });
                break;
            }
            const edge = edges.find((e: any) => e.source === currentNode.id);
            currentNode = edge ? nodes.find((n: any) => n.id === edge.target) : null;
        }

        await prisma.execution.create({ data: { workflowId, status: 'COMPLETED', logs: JSON.stringify(logs) } });
        return NextResponse.json({ success: true, message: "Workflow executed successfully" });
    } catch (error) {
        console.error(error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}