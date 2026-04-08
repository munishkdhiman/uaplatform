import crypto from 'crypto';

// ─── Razorpay Server-Side Helpers ─────────────────────────────────────────────

const RAZORPAY_KEY_ID = process.env.RAZORPAY_KEY_ID ?? '';
const RAZORPAY_KEY_SECRET = process.env.RAZORPAY_KEY_SECRET ?? '';
const RAZORPAY_WEBHOOK_SECRET = process.env.RAZORPAY_WEBHOOK_SECRET ?? '';

/**
 * Verify Razorpay payment signature using HMAC-SHA256.
 */
export function verifyPaymentSignature({
  orderId,
  paymentId,
  signature,
}: {
  orderId: string;
  paymentId: string;
  signature: string;
}): boolean {
  const generated_signature = crypto
    .createHmac('sha256', RAZORPAY_KEY_SECRET)
    .update(`${orderId}|${paymentId}`)
    .digest('hex');
  return generated_signature === signature;
}

/**
 * Verify Razorpay subscription signature.
 */
export function verifySubscriptionSignature({
  subscriptionId,
  paymentId,
  signature,
}: {
  subscriptionId: string;
  paymentId: string;
  signature: string;
}): boolean {
  const generated_signature = crypto
    .createHmac('sha256', RAZORPAY_KEY_SECRET)
    .update(`${paymentId}|${subscriptionId}`)
    .digest('hex');
  return generated_signature === signature;
}

/**
 * Verify Razorpay webhook signature.
 */
export function verifyWebhookSignature(body: string, signature: string): boolean {
  const expected = crypto
    .createHmac('sha256', RAZORPAY_WEBHOOK_SECRET)
    .update(body)
    .digest('hex');
  return expected === signature;
}

/**
 * Create an authorization header for Razorpay REST API calls.
 */
export function getRazorpayAuth(): string {
  return 'Basic ' + Buffer.from(`${RAZORPAY_KEY_ID}:${RAZORPAY_KEY_SECRET}`).toString('base64');
}

/**
 * Map plan name to tier.
 */
export function planToTier(planId: string): 'free' | 'premium' | 'analyst' {
  if (planId.includes('analyst')) return 'analyst';
  if (planId.includes('pro')) return 'premium';
  return 'free';
}

/**
 * Plan configuration.
 */
export const PLAN_CONFIG = {
  pro_monthly: { name: 'Pro Monthly', amount: 39900, currency: 'INR', period: 'monthly' },
  pro_annual: { name: 'Pro Annual', amount: 249900, currency: 'INR', period: 'yearly' },
  analyst_monthly: { name: 'Analyst Monthly', amount: 99900, currency: 'INR', period: 'monthly' },
  analyst_annual: { name: 'Analyst Annual', amount: 799900, currency: 'INR', period: 'yearly' },
} as const;

export { RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET };
