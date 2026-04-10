import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import fs from 'fs';
import path from 'path';

// Local path to mock DB
const mockUsersPath = path.join(process.cwd(), 'src/data/mockUsers.json');

function getMockUsers() {
  if (!fs.existsSync(mockUsersPath)) return [];
  try {
    return JSON.parse(fs.readFileSync(mockUsersPath, 'utf8'));
  } catch {
    return [];
  }
}

function saveMockUsers(users: any[]) {
  fs.writeFileSync(mockUsersPath, JSON.stringify(users, null, 2));
}

// GET: List all users
export async function GET(req: Request) {
  const session = await auth();
  if (!session || session.user.role !== 'admin') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const users = getMockUsers().map((u: any) => ({
    id: u.id,
    name: u.name,
    email: u.email,
    tier: u.tier,
    role: u.role,
    status: u.suspended ? 'Suspended' : 'Active',
    joined: new Date(u.createdAt).toISOString().split('T')[0]
  }));

  return NextResponse.json(users);
}

// PATCH: Update user tier/role/status
export async function PATCH(req: Request) {
  const session = await auth();
  if (!session || session.user.role !== 'admin') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id, tier, role, status } = await req.json();
  if (!id) return NextResponse.json({ error: 'Missing user ID' }, { status: 400 });

  const users = getMockUsers();
  const user = users.find((u: any) => u.id === id);
  if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 });

  if (tier) user.tier = tier;
  if (role) user.role = role;
  if (status) user.suspended = (status === 'Suspended');

  saveMockUsers(users);

  return NextResponse.json({ success: true, user: {
    id: user.id,
    name: user.name,
    email: user.email,
    tier: user.tier,
    role: user.role,
    status: user.suspended ? 'Suspended' : 'Active',
  }});
}
