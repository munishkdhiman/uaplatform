import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { auth } from '@/auth';
import { AccountDashboard } from '@/components/account/AccountDashboard';
import type { SessionUser } from '@/lib/auth-types';

export const metadata: Metadata = {
  title: 'My Account',
  description: 'Manage your UA Platform account settings, alerts, and subscription.',
};

export default async function AccountPage() {
  const session = await auth();
  if (!session?.user) redirect('/login?callbackUrl=/account');

  return <AccountDashboard user={session.user as SessionUser} />;
}
