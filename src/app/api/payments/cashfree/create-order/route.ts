import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';
import { getCashfreeHeaders, PlanId, BASE_URL } from '@/lib/cashfree';
import { getPricingPlans } from '@/lib/pricingLoader';

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { planId, isAnnual } = await req.json();
    const plans = getPricingPlans();
    const plan = plans.find(p => p.id === planId);
    
    if (!plan || planId === 'free') {
      return NextResponse.json({ error: 'Invalid plan ID' }, { status: 400 });
    }

    const orderAmount = isAnnual ? plan.annualPrice : plan.monthlyPrice;
    
    // Order ID needs to be unique. Alphanumeric only. Max length 50.
    const orderId = `order_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;

    const payload = {
       order_id: orderId,
       order_amount: orderAmount,
       order_currency: 'INR',
       customer_details: {
          customer_id: session.user.id.replace(/[^a-zA-Z0-9_-]/g, '').substring(0, 50),
          customer_email: session.user.email,
          customer_phone: "9999999999", // Sandbox standard generic mobile
          customer_name: session.user.name || "Test User"
       },
       order_meta: {
          return_url: `${process.env.NEXTAUTH_URL}/subscriptions/status?order_id={order_id}`,
          notify_url: `${process.env.NEXTAUTH_URL}/api/payments/cashfree/webhook`,
       },
       order_tags: {
          plan: planId
       }
    };

    const response = await fetch(`${BASE_URL}/orders`, {
      method: 'POST',
      headers: getCashfreeHeaders(),
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error('Cashfree order creation failed:', errorData);
      return NextResponse.json(
        { error: 'Failed to create order. Please check Cashfree keys.' },
        { status: 502 }
      );
    }

    const orderData = await response.json();

    return NextResponse.json({
      orderId: orderData.order_id,
      paymentSessionId: orderData.payment_session_id,
      amount: orderAmount,
      currency: 'INR',
      planId,
    });
  } catch (error) {
    console.error('Order creation error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
