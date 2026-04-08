import { NextRequest, NextResponse } from 'next/server';
import { verifyWebhookSignature, planToTier } from '@/lib/razorpay';

export async function POST(req: NextRequest) {
  try {
    const body = await req.text();
    const signature = req.headers.get('x-razorpay-signature') ?? '';

    // Verify webhook signature
    const isValid = verifyWebhookSignature(body, signature);
    if (!isValid) {
      console.warn('⚠ Razorpay webhook: Invalid signature');
      return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
    }

    const event = JSON.parse(body);
    const eventType = event.event;
    console.log(`📥 Razorpay webhook: ${eventType}`);

    switch (eventType) {
      case 'subscription.activated': {
        const sub = event.payload?.subscription?.entity;
        const planId = sub?.plan_id ?? '';
        const email = sub?.notes?.user_email ?? 'unknown';
        const newTier = planToTier(planId);
        console.log(`✅ Subscription activated for ${email} → ${newTier}`);
        // TODO: Update user tier in database
        break;
      }

      case 'subscription.charged': {
        const sub = event.payload?.subscription?.entity;
        const email = sub?.notes?.user_email ?? 'unknown';
        console.log(`💰 Subscription charged for ${email}`);
        // TODO: Record payment in database
        break;
      }

      case 'subscription.cancelled': {
        const sub = event.payload?.subscription?.entity;
        const email = sub?.notes?.user_email ?? 'unknown';
        console.log(`🔴 Subscription cancelled for ${email} → reverting to free`);
        // TODO: Downgrade user tier to 'free' in database
        break;
      }

      case 'payment.captured': {
        const payment = event.payload?.payment?.entity;
        console.log(`💳 Payment captured: ₹${payment?.amount / 100} — ${payment?.id}`);
        break;
      }

      default:
        console.log(`ℹ️ Unhandled webhook event: ${eventType}`);
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error('Webhook processing error:', error);
    return NextResponse.json({ error: 'Webhook processing failed' }, { status: 500 });
  }
}
