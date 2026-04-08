import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';
import { getRazorpayAuth, RAZORPAY_KEY_ID, PLAN_CONFIG } from '@/lib/razorpay';

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { planId } = await req.json();
    if (!planId || !(planId in PLAN_CONFIG)) {
      return NextResponse.json({ error: 'Invalid plan ID' }, { status: 400 });
    }

    const plan = PLAN_CONFIG[planId as keyof typeof PLAN_CONFIG];

    // Create a Razorpay order (using Orders API for one-time payment simulation)
    // In production, you'd create a Subscription via the Subscriptions API
    const response = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': getRazorpayAuth(),
      },
      body: JSON.stringify({
        amount: plan.amount,
        currency: plan.currency,
        receipt: `receipt_${Date.now()}`,
        notes: {
          plan_id: planId,
          user_email: session.user.email,
          user_name: session.user.name,
        },
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error('Razorpay order creation failed:', errorData);
      return NextResponse.json(
        { error: 'Failed to create order. Please check your Razorpay keys.' },
        { status: 502 }
      );
    }

    const order = await response.json();

    return NextResponse.json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId: RAZORPAY_KEY_ID,
      planId,
      planName: plan.name,
    });
  } catch (error) {
    console.error('Subscription creation error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
