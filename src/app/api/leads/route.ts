import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';

const ZOHO_CLIENT_ID = process.env.ZOHO_CLIENT_ID;
const ZOHO_CLIENT_SECRET = process.env.ZOHO_CLIENT_SECRET;
// Note: ZOHO_REFRESH_TOKEN is theoretically required here for production execution.

export async function POST(req: NextRequest) {
  try {
    const session = await auth();

    // 1. Enforce strict session requirements (Server-Side Security)
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized. Please login to express interest.' }, { status: 401 });
    }

    const { cin, legalName, source } = await req.json();

    if (!cin || !legalName) {
      return NextResponse.json({ error: 'Missing CRM payload constraints.' }, { status: 400 });
    }

    // 2. Draft the Zoho CRM standard Lead generation payload structure.
    const zohoPayload = {
       data: [
          {
             Last_Name: session.user.name || 'Anonymous Platform User',
             Company: legalName,
             Email: session.user.email,
             Lead_Source: source || 'Unlisted Assets Portal',
             Description: `User expressed interest in CIN: ${cin}`
          }
       ]
    };

    console.log('[ZOHO CRM] Triggering live lead creation sequence...');

    const ZOHO_REFRESH_TOKEN = process.env.ZOHO_REFRESH_TOKEN;

    if (!ZOHO_CLIENT_ID || !ZOHO_CLIENT_SECRET || !ZOHO_REFRESH_TOKEN) {
       console.error('Zoho Credentials missing (Requires ZOHO_CLIENT_ID, ZOHO_CLIENT_SECRET, ZOHO_REFRESH_TOKEN). Note: ZOHO_CLIENT_SECRET currently appears to be a CashFree key format.');
       return NextResponse.json({ error: 'CRM credentials misconfigured or missing.' }, { status: 500 });
    }

    // 3. Negotiate active Bearer Access Token using Zoho OAuth endpoint (Indian DC)
    const tokenRes = await fetch(`https://accounts.zoho.in/oauth/v2/token?refresh_token=${ZOHO_REFRESH_TOKEN}&client_id=${ZOHO_CLIENT_ID}&client_secret=${ZOHO_CLIENT_SECRET}&grant_type=refresh_token`, {
       method: 'POST'
    });

    if (!tokenRes.ok) {
        console.error('Zoho OAuth Token generation failed:', await tokenRes.text());
        return NextResponse.json({ error: 'Failed to negotiate authentication with Zoho CRM.' }, { status: 502 });
    }

    const { access_token } = await tokenRes.json();

    // 4. Push payload into Zoho CRM Leads array
    const crmRes = await fetch('https://www.zohoapis.in/crm/v2/Leads', {
       method: 'POST',
       headers: {
          'Authorization': `Zoho-oauthtoken ${access_token}`,
          'Content-Type': 'application/json'
       },
       body: JSON.stringify(zohoPayload)
    });

    const crmData = await crmRes.json();
    console.log('[ZOHO CRM RESPONSE]', crmData);

    if (!crmRes.ok || crmData?.data?.[0]?.status === 'error') {
       console.error('Zoho Lead Push Error:', crmData);
       return NextResponse.json({ error: 'Failed to create lead in Zoho.' }, { status: 502 });
    }

    return NextResponse.json({ 
       success: true, 
       message: 'Lead registered successfully in Zoho CRM.'
    });

  } catch (error) {
    console.error('Zoho routing error:', error);
    return NextResponse.json({ error: 'Internal routing error building the CRM payload.' }, { status: 500 });
  }
}
