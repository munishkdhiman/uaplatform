import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';
import { getCashfreeHeaders, BASE_URL } from '@/lib/cashfree';
import fs from 'fs';
import path from 'path';

// Update local dummy DB logic since no ORM
const mockUsersPath = path.join(process.cwd(), 'src/data/mockUsers.json');
function updateMockUserTier(email: string, newTier: string) {
   try {
      if (fs.existsSync(mockUsersPath)) {
         const users = JSON.parse(fs.readFileSync(mockUsersPath, 'utf8'));
         const target = users.find((u: any) => u.email === email);
         if (target) {
            target.tier = newTier;
            fs.writeFileSync(mockUsersPath, JSON.stringify(users, null, 2));
         }
      }
   } catch(e) {
      console.error('Failed to update mock DB tier:', e);
   }
}

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { orderId } = await req.json();

    if (!orderId) {
      return NextResponse.json({ error: 'Missing order ID' }, { status: 400 });
    }

    // Call Cashfree verification API
    const response = await fetch(`${BASE_URL}/orders/${orderId}`, {
      method: 'GET',
      headers: getCashfreeHeaders(),
    });

    if (!response.ok) {
        return NextResponse.json({ error: 'Order not found in PG' }, { status: 404 });
    }

    const orderStatus = await response.json();

    if (orderStatus.order_status === 'PAID') {
        const planId = orderStatus.order_tags?.plan || 'premium';
        const newTier = planId; // 'premium' or whatever id is used

        updateMockUserTier(session.user.email, newTier);

        return NextResponse.json({
            success: true,
            tier: newTier,
            message: `Successfully upgraded to ${newTier}!`,
        });
    }

    return NextResponse.json({ success: false, status: orderStatus.order_status });

  } catch (error) {
    console.error('Payment verification error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
