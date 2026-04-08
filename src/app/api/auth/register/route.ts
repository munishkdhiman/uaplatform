import { NextRequest, NextResponse } from 'next/server';
import { registerUser } from '@/auth';

export async function POST(req: NextRequest) {
  try {
    const { name, email, password } = await req.json();

    if (!name || !email || !password) {
      return NextResponse.json({ error: 'All fields are required.' }, { status: 400 });
    }

    const result = await registerUser(name, email, password);

    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: 409 });
    }

    return NextResponse.json({
      success: true,
      // devOtp is only set when SMTP is not configured (dev mode)
      devOtp: result.devOtp,
      emailSent: result.emailSent,
    });
  } catch {
    return NextResponse.json({ error: 'Internal server error.' }, { status: 500 });
  }
}
