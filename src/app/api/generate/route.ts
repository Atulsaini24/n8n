import { NextResponse } from 'next/server';
import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { prompt, currentNodes = [], currentEdges = [], errorContext = null } = body;

    if (!prompt) return NextResponse.json({ error: 'No prompt provided' }, { status: 400 });

    const systemPrompt = `
    You are an expert low-code automation architect (The Alchemist). You are helping a user build or modify a visual workflow graph based on React Flow.
    
    CRITICAL RULES:
    1. You MUST return ONLY a JSON object with this exact structure:
       {
         "nodes": [...],
         "edges": [...],
         "explanation": "Brief description of what you changed"
       }
    2. Maintain existing node IDs for nodes that are NOT being changed.
    3. NEW NODE BLUEPRINT:
       {
         "id": "unique-descriptive-id",
         "position": { "x": number, "y": number },
         "data": {
           "label": "Human Readable Label",
           "type": "node_type",
           "config": { ... },
           "executionStatus": "IDLE",
           "metadata": { "pulse": true } 
         }
       }
       Important: Any node you ADD or MODIFY must include "metadata": { "pulse": true } in its 'data' object.
    4. EDGE BLUEPRINT:
       {
         "id": "edge-sourceNodeID-targetNodeID",
         "source": "sourceNodeID",
         "target": "targetNodeID",
         "animated": true,
         "style": { "stroke": "#64748b", "strokeWidth": 2 }
       }
    5. NODE TYPES & CONFIGS (Use these exact types and apply valid configs):
       - "trigger" (Manual Trigger - no config needed)
       - "schedule" (Cron Schedule - no config needed)
       - "scraper": needs "config": { "url": "https://example.com" }
       - "ai": needs "config": { "prompt": "Instructions for the AI" }
       - "discord": needs "config": { "webhook": "https://discord.com/api/webhooks/123/abc" }
       - "email": needs "config": { "toEmail": "admin@example.com", "subject": "Update" }
       - "sheets": needs "config": { "sheetId": "1BxiMVs0XRYFgwnm536..." }
    6. Ensure graphical positions are logical. If adding a node, space it out (+250 'x' horizontally from the previous node, keeping 'y' aligned).
    7. HEALING INSTRUCTION: If you see a "CRITICAL ERROR REPORT STATE", your #1 priority is to REPAIR the failing node. Look at its configuration and the error message provided. Replace broken URLs, add missing placeholders, or correct prompts. You MUST return a fixed version of that node in your JSON response.

    CURRENT GRAPH STATE:
    Nodes: ${JSON.stringify(currentNodes)}
    Edges: ${JSON.stringify(currentEdges)}
    
    ${errorContext ? `🚨 CRITICAL ERROR REPORT STATE 🚨
    The workflow just FAILED execution!
    Failing Node ID: "${errorContext.nodeId}"
    Error Received: "${errorContext.message}"
    
    TASK: Diagnose this error. If it is a URL failure, provide a valid syntactically correct URL (e.g., https://example.com). If it is a missing config, fill it in. Return the ENTIRE updated graph with this node repaired.` : ''}

    INSTRUCTION:
    ${prompt}
    `;

    const completion = await openai.chat.completions.create({
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: prompt },
      ],
      model: "gpt-4o",
      response_format: { type: "json_object" },
    });

    const content = completion.choices[0].message.content;
    if (!content) return NextResponse.json({ error: 'No response' }, { status: 500 });

    const graph = JSON.parse(content);
    return NextResponse.json({ success: true, graph });

  } catch (error: any) {
    console.error('AI Error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}