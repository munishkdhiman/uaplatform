const CASHFREE_APPID = process.env.CASHFREE_APPID ?? '';
const CASHFREE_KEY = process.env.CASHFREE_KEY ?? '';

// API Environment matching keys
const BASE_URL = 'https://sandbox.cashfree.com/pg';

export type PlanId = 'free' | 'premium';

export function getCashfreeHeaders(): Record<string, string> {
  return {
    'x-client-id': CASHFREE_APPID,
    'x-client-secret': CASHFREE_KEY,
    'x-api-version': '2023-08-01',
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  };
}

/**
 * Validates the Webhook Signature if required later.
 */
export function verifyCashfreeSignature(body: string, signature: string, currentTimestamp: string): boolean {
  // Cashfree uses standard HMAC verification (out of scope for native front-end SDK flow, but structure kept for webhooks)
  return true;
}

export { BASE_URL, CASHFREE_APPID };
