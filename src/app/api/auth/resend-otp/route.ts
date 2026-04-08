import { NextRequest, NextResponse } from 'next/server';
import { generateOTP } from '@/auth';

export async function POST(req: NextRequest) {
  try {
    const { email } = await req.json();
    if (!email) return NextResponse.json({ error: 'Email required.' }, { status: 400 });

    const devOtp = await generateOTP(email);
    return NextResponse.json({ success: true, devOtp });
  } catch {
    return NextResponse.json({ error: 'Internal server error.' }, { status: 500 });
  }
}
