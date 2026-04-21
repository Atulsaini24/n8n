import { NextResponse } from 'next/server';
import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const prompt = body.prompt;

    if (!prompt) return NextResponse.json({ error: 'No prompt provided' }, { status: 400 });

    const systemPrompt = `
    You are an AI automation architect. You convert user descriptions into a JSON workflow for React Flow.
    
    You MUST return ONLY a JSON object with this exact structure:
    {
      "nodes": [
        { "id": "1", "type": "trigger", "position": { "x": 100, "y": 100 }, "data": { "label": "Start", "type": "trigger" } }
      ],
      "edges": [
        { "id": "e1-2", "source": "1", "target": "2" }
      ]
    }

    Available node types: "trigger", "scraper", "ai", "email", "sheets", "discord", "slack", "schedule", "webhook".
    Ensure positions are spaced out (x: +200 for each step).
    `;

    const completion = await openai.chat.completions.create({
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: `Create a workflow for: ${prompt}` },
      ],
      model: "gpt-4o", // or "gpt-3.5-turbo" if you want it cheaper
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