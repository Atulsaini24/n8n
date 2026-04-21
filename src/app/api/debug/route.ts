import { db } from '@/lib/db';
import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';

export async function POST(req: Request) {
  try {
    // FIX: Added 'await' here
    const { userId } = await auth();
    
    if (!userId) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    
    // Create workflow linked to YOU
    const workflow = await db.workflow.create({
        data: {
            userId: userId, 
            name: body.name || "Untitled Workflow",
            nodes: JSON.stringify(body.nodes || []),
            edges: JSON.stringify(body.edges || []),
            status: "DRAFT"
        }
    });

    return NextResponse.json({ success: true, workflowId: workflow.id });
  } catch(e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

export async function GET(req: Request) {
    // FIX: Added 'await' here too
    const { userId } = await auth();

    if (!userId) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const workflows = await db.workflow.findMany({
        where: { userId }, 
        orderBy: { updatedAt: 'desc' }
    });

    return NextResponse.json(workflows);
}