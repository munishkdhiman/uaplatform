import { NextRequest, NextResponse } from 'next/server';
import { generateSmsOTP, verifySmsOTP, findUserById, enableTwoFactor } from '@/auth';
import { sendSMSOTP, validateIndianPhone } from '@/lib/smsOtp';
import { auth } from '@/auth';

/**
 * POST /api/auth/sms-otp
 * Body: { action: 'send' | 'verify', phone?: string, code?: string }
 *
 * 'send'   → generates OTP and sends SMS to phone
 * 'verify' → verifies the OTP, enables 2FA on user if requested
 */
export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    const body = await req.json();
    const { action } = body;

    // ─── SEND ─────────────────────────────────────────────────────────────
    if (action === 'send') {
      const { phone } = body;
      if (!phone) return NextResponse.json({ error: 'Phone number required.' }, { status: 400 });

      const cleaned = validateIndianPhone(phone);
      if (!cleaned) {
        return NextResponse.json({ error: 'Invalid Indian mobile number.' }, { status: 400 });
      }

      const otp = generateSmsOTP(cleaned);
      const result = await sendSMSOTP(cleaned, otp);

      // Always return devOtp if SMS was not delivered (API key present but failed → DLT/sandbox)
      // This ensures 2FA setup still works during Fast2SMS trial / DLT registration
      return NextResponse.json({
        success: true,
        sent: result.sent,
        devOtp: !result.sent ? otp : undefined,
        ...(result.error ? { smsError: result.error } : {}),
      });
    }

    // ─── VERIFY ───────────────────────────────────────────────────────────
    if (action === 'verify') {
      const { phone, code, enable2FA } = body;
      if (!phone || !code) {
        return NextResponse.json({ error: 'Phone and code required.' }, { status: 400 });
      }

      const cleaned = validateIndianPhone(phone);
      if (!cleaned) {
        return NextResponse.json({ error: 'Invalid phone number.' }, { status: 400 });
      }

      const valid = verifySmsOTP(cleaned, code);
      if (!valid) {
        return NextResponse.json({ error: 'Invalid or expired SMS code.' }, { status: 400 });
      }

      // Optionally enable 2FA on user profile
      if (enable2FA && session?.user?.id) {
        enableTwoFactor(session.user.id, cleaned);
      }

      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: 'Invalid action.' }, { status: 400 });
  } catch {
    return NextResponse.json({ error: 'Internal server error.' }, { status: 500 });
  }
}
