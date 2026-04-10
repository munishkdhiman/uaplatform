import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import fs from 'fs';
import path from 'path';

const analyticsPath = path.join(process.cwd(), 'src/data/analytics.json');

function getAnalytics() {
  if (!fs.existsSync(analyticsPath)) return [];
  try {
    return JSON.parse(fs.readFileSync(analyticsPath, 'utf8'));
  } catch {
    return [];
  }
}

function saveAnalytics(data: any[]) {
  fs.writeFileSync(analyticsPath, JSON.stringify(data, null, 2));
}

// POST: Add a new view tracking event
export async function POST(req: Request) {
  const session = await auth();

  // We can track anonymous users too, but we will mark them as "Guest / Anonymous"
  const userIdentifier = session?.user?.email || 'Guest / Anonymous';

  try {
    const { cin, companyName, tab } = await req.json();

    if (!cin || !tab) {
      return NextResponse.json({ error: 'Missing properties' }, { status: 400 });
    }

    const views = getAnalytics();
    
    views.push({
      id: Date.now().toString() + Math.random().toString(36).substring(7),
      user: userIdentifier,
      cin,
      company: companyName || cin,
      tab,
      timestamp: new Date().toISOString()
    });

    saveAnalytics(views);

    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json({ error: 'Failed to process tracking' }, { status: 500 });
  }
}
