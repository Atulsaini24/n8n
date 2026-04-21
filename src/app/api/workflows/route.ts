import { db } from '@/lib/db';
import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';

export const dynamic = 'force-dynamic'; 

// 1. CREATE NEW WORKFLOW
export async function POST(req: Request) {
  try {
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json();
    
    // Pack nodes/edges into 'definition'
    const definition = JSON.stringify({
        nodes: body.nodes || [],
        edges: body.edges || []
    });

    const workflow = await db.workflow.create({
        data: {
            userId: userId,
            name: body.name || "Untitled Workflow",
            definition: definition, // <--- SAVING TO DEFINITION
            status: "DRAFT"
        }
    });

    return NextResponse.json({ success: true, workflowId: workflow.id });
  } catch(e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

// 2. GET ALL WORKFLOWS
export async function GET(req: Request) {
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    if (id) {
        const workflow = await db.workflow.findUnique({ where: { id } });
        if (!workflow || workflow.userId !== userId) {
            return NextResponse.json({ error: "Not found" }, { status: 404 });
        }
        
        // UNPACK definition so frontend gets 'nodes' and 'edges'
        let nodes = [];
        let edges = [];
        if (workflow.definition) {
            const parsed = JSON.parse(workflow.definition);
            nodes = parsed.nodes || [];
            edges = parsed.edges || [];
        }

        return NextResponse.json({
            ...workflow,
            nodes,
            edges
        });
    }

    const workflows = await db.workflow.findMany({
        where: { userId }, 
        orderBy: { updatedAt: 'desc' }
    });

    return NextResponse.json(workflows);
}

// 3. UPDATE WORKFLOW
export async function PATCH(req: Request) {
    try {
        const { userId } = await auth();
        if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

        const body = await req.json();
        const { id, name, nodes, edges } = body;

        console.log("--- PATCH ---");
        console.log("Updating:", id);
        console.log("New Name:", name);

        if (!id) return NextResponse.json({ error: "ID required" }, { status: 400 });

        const existing = await db.workflow.findUnique({ where: { id } });
        if (!existing || existing.userId !== userId) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
        }

        // PREPARE DATA
        const updateData: any = {};
        
        // Update Name if provided
        if (name !== undefined) updateData.name = name;

        // Update Definition if nodes/edges provided
        if (nodes || edges) {
            // If only one is sent, we need to fetch existing to not lose data
            let currentNodes = [];
            let currentEdges = [];
            if (existing.definition) {
                const parsed = JSON.parse(existing.definition);
                currentNodes = parsed.nodes || [];
                currentEdges = parsed.edges || [];
            }
            
            updateData.definition = JSON.stringify({
                nodes: nodes || currentNodes,
                edges: edges || currentEdges
            });
        }

        const updated = await db.workflow.update({
            where: { id },
            data: updateData // <--- SAVING CORRECTLY NOW
        });

        console.log("Update Success");
        return NextResponse.json({ success: true, workflow: updated });

    } catch (e: any) {
        console.error("PATCH ERROR:", e);
        return NextResponse.json({ error: e.message }, { status: 500 });
    }
}

// 4. DELETE WORKFLOW
export async function DELETE(req: Request) {
    try {
        const { userId } = await auth();
        if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

        const { searchParams } = new URL(req.url);
        const id = searchParams.get('id');

        if (!id) return NextResponse.json({ error: "ID required" }, { status: 400 });

        const existing = await db.workflow.findUnique({ where: { id } });
        if (!existing || existing.userId !== userId) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
        }

        await db.workflow.delete({ where: { id } });

        return NextResponse.json({ success: true });
    } catch (e: any) {
        return NextResponse.json({ error: e.message }, { status: 500 });
    }
}