import { NextRequest, NextResponse } from 'next/server';
import { verifyOTP } from '@/auth';

export async function POST(req: NextRequest) {
  try {
    const { email, code } = await req.json();
    if (!email || !code) {
      return NextResponse.json({ error: 'Email and code required.' }, { status: 400 });
    }
    const valid = verifyOTP(email, code);
    if (!valid) {
      return NextResponse.json({ error: 'Invalid or expired verification code.' }, { status: 400 });
    }
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Internal server error.' }, { status: 500 });
  }
}
