import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import Stripe from 'stripe';

const prisma = new PrismaClient();
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

export async function POST(req: Request) {
  const body = await req.text();
  const sig = req.headers.get('stripe-signature') as string;

  // In production, you MUST use the real webhook secret from dashboard
  // const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET; 
  
  let event;

  try {
    // For localhost testing simplicity, we parse widely. 
    // In Production: event = stripe.webhooks.constructEvent(body, sig, endpointSecret!);
    event = JSON.parse(body);
  } catch (err: any) {
    return NextResponse.json({ error: `Webhook Error: ${err.message}` }, { status: 400 });
  }

  // Handle the event
  if (event.type === 'checkout.session.completed') {
    const session = event.data.object;
    const userId = session.metadata?.userId;

    if (userId) {
        console.log(`💰 Payment received from ${userId}. Adding credits...`);
        
        await prisma.userBalance.upsert({
            where: { userId },
            create: { userId, credits: 50 }, // Initial + 50
            update: { credits: { increment: 50 } }
        });
    }
  }

  return NextResponse.json({ received: true });
}