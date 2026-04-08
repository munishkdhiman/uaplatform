/**
 * UA Platform — SMS OTP Service via Fast2SMS
 * Phase 3: Used for optional 2FA on login
 *
 * API Key: FAST2SMS_KEY
 * Docs: https://docs.fast2sms.com
 */

export interface SMSResult {
  sent: boolean;
  requestId?: string;
  error?: string;
  devMode?: boolean;
}

/**
 * Send a 6-digit OTP via Fast2SMS transactional route.
 * Phone must be a 10-digit Indian mobile number (no +91 prefix).
 */
export async function sendSMSOTP(phone: string, otp: string): Promise<SMSResult> {
  const apiKey = process.env.FAST2SMS_KEY;

  if (!apiKey) {
    console.log(`📱 DEV — FAST2SMS not configured. OTP for ${phone}: ${otp}`);
    return { sent: false, devMode: true };
  }

  // Sanitise phone: strip spaces, dashes, +91 prefix
  const cleaned = phone.replace(/\D/g, '').replace(/^91/, '').slice(-10);

  if (cleaned.length !== 10) {
    return { sent: false, error: 'Invalid phone number. Must be 10 digits.' };
  }

  try {
    const response = await fetch('https://www.fast2sms.com/dev/bulkV2', {
      method: 'POST',
      headers: {
        authorization: apiKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        route: 'otp',
        variables_values: otp,
        numbers: cleaned,
      }),
    });

    const data = await response.json();

    if (data.return === true) {
      return { sent: true, requestId: data.request_id };
    }

    console.error('Fast2SMS error:', data);
    return { sent: false, error: data.message?.[0] ?? 'SMS delivery failed.' };
  } catch (err) {
    console.error('Fast2SMS fetch error:', err);
    return { sent: false, error: 'SMS service unavailable.' };
  }
}

/**
 * Validate Indian mobile number format.
 * Returns cleaned 10-digit string or null if invalid.
 */
export function validateIndianPhone(raw: string): string | null {
  const cleaned = raw.replace(/\D/g, '').replace(/^91/, '').slice(-10);
  if (cleaned.length !== 10) return null;
  if (!/^[6-9]/.test(cleaned)) return null; // Indian mobile starts with 6-9
  return cleaned;
}
