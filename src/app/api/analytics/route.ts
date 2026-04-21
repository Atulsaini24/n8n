import { NextResponse } from 'next/server';
import { db } from '@/lib/db'; 
import { auth } from '@clerk/nextjs/server';

export async function GET() {
  try {
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    // 1. Get Credits
    let credits = 0;
    try {
        let userBalance = await db.userBalance.findUnique({ where: { userId } });
        if (!userBalance) {
            userBalance = await db.userBalance.create({ data: { userId, credits: 10 } });
        }
        credits = userBalance.credits;
    } catch (e) {
        console.warn("UserBalance table missing, defaulting to 0");
    }

    // 2. Get Totals
    const totalWorkflows = await db.workflow.count({ where: { userId } });
    const totalExecutions = await db.execution.count({ 
        where: { workflow: { userId } } 
    });

    // 3. Get Recent Executions
    const recentExecutions = await db.execution.findMany({
        where: { workflow: { userId } },
        take: 5,
        orderBy: { startedAt: 'desc' },
        include: { 
            workflow: { select: { name: true, id: true } } 
        }
    });

    // 4. Chart Data
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const lastWeekExecutions = await db.execution.findMany({
        where: { 
            workflow: { userId }, 
            startedAt: { gte: sevenDaysAgo } 
        },
        select: { startedAt: true, status: true }
    });

    const chartMap = new Map();
    for (let i = 6; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        const label = d.toLocaleDateString('en-US', { weekday: 'short' }); 
        chartMap.set(label, { name: label, success: 0, failed: 0 });
    }

    // --- FIX: Added ': any' type here ---
    lastWeekExecutions.forEach((exec: any) => {
        const label = new Date(exec.startedAt).toLocaleDateString('en-US', { weekday: 'short' });
        if (chartMap.has(label)) {
            const entry = chartMap.get(label);
            if (exec.status === 'COMPLETED') entry.success++;
            else entry.failed++;
        }
    });

    const chartData = Array.from(chartMap.values());

    return NextResponse.json({
        credits,
        totalWorkflows,
        totalExecutions,
        recentExecutions,
        chartData
    });

  } catch (error: any) {
      console.error("Analytics Error:", error);
      return NextResponse.json({ error: error.message }, { status: 500 });
  }
}