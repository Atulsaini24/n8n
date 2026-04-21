import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function GET() {
  try {
    const now = new Date();
    console.log(`⏰ Cron Heartbeat: ${now.toISOString()}`);

    // 1. Get ALL workflows (In a real app, you'd filter by a 'nextRun' column for speed)
    const workflows = await prisma.workflow.findMany({
        where: { status: 'PUBLISHED' }
    });

    const jobsToRun = [];

    // 2. Filter: Find workflows that have a "Schedule" node
    for (const wf of workflows) {
        const def = JSON.parse(wf.definition);
        const nodes = def.nodes || [];
        
        // Find the Schedule Node
        const scheduleNode = nodes.find((n: any) => n.data.type === 'schedule');
        
        if (scheduleNode) {
            // Found one! In a real app, we check cron syntax here (e.g. "Every hour")
            // For this V1, we will just run it if it exists (or add a simple interval check)
            console.log(`   👉 Found Scheduled Workflow: ${wf.name} (${wf.id})`);
            jobsToRun.push(wf);
        }
    }

    console.log(`   ✅ Triggering ${jobsToRun.length} workflows...`);

    // 3. Execute them (Fire and Forget)
    for (const job of jobsToRun) {
        // We call our own /execute endpoint
        // Note: In production, use a Queue (like Redis/BullMQ)
        const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
        
        fetch(`${baseUrl}/api/execute`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ workflowId: job.id })
        }).catch(err => console.error(`   ❌ Failed to trigger ${job.id}:`, err));
    }

    return NextResponse.json({ success: true, triggered: jobsToRun.length });

  } catch (error: any) {
    console.error("Cron Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}