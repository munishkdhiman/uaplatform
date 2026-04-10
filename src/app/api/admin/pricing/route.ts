import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';
import fs from 'fs';
import path from 'path';
import { getPricingPlans } from '@/lib/pricingLoader';

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user || session.user.role !== 'admin') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  }

  const plans = getPricingPlans();
  return NextResponse.json({ plans });
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user || session.user.role !== 'admin') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  }

  try {
    const plans = await req.json();
    
    const settingsDir = path.join(process.cwd(), 'data', 'settings');
    if (!fs.existsSync(settingsDir)) {
      fs.mkdirSync(settingsDir, { recursive: true });
    }
    
    const pricingFile = path.join(settingsDir, 'pricing.json');
    fs.writeFileSync(pricingFile, JSON.stringify(plans, null, 2), 'utf8');

    return NextResponse.json({ success: true, message: 'Pricing plans updated successfully' });
  } catch (error) {
    console.error('Failed to update pricing:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
