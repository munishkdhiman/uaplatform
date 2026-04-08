import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';
import { verifyPaymentSignature, planToTier } from '@/lib/razorpay';

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, planId } = await req.json();

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return NextResponse.json({ error: 'Missing payment details' }, { status: 400 });
    }

    // Verify signature
    const isValid = verifyPaymentSignature({
      orderId: razorpay_order_id,
      paymentId: razorpay_payment_id,
      signature: razorpay_signature,
    });

    if (!isValid) {
      return NextResponse.json({ error: 'Invalid payment signature' }, { status: 400 });
    }

    // Determine new tier from plan
    const newTier = planToTier(planId ?? '');

    // In production, update the user's tier in the database
    // For now, we log the upgrade
    console.log(`✅ Payment verified for ${session.user.email}: ${planId} → ${newTier}`);
    console.log(`   Order: ${razorpay_order_id}`);
    console.log(`   Payment: ${razorpay_payment_id}`);

    return NextResponse.json({
      success: true,
      tier: newTier,
      message: `Successfully upgraded to ${newTier}!`,
    });
  } catch (error) {
    console.error('Payment verification error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
