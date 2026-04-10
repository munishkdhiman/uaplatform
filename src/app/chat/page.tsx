import { redirect } from 'next/navigation';
import { getCompanyByCin } from '@/lib/companyDataLoader';
import { ChatInboxClient } from './ChatInboxClient';
import { auth } from '@/auth';

export const dynamic = 'force-dynamic';

interface Props {
  searchParams: Promise<{ cin?: string }>;
}

export default async function ChatPage({ searchParams }: Props) {
  const { cin } = await searchParams;
  const session = await auth();

  // Matrix #62: AI Chatbot Interface — guest: BLURRED, free: LOCKED, premium: VISIBLE
  if (!session?.user) {
    // Guest — redirect to login
    redirect('/login?callbackUrl=/chat' + (cin ? `?cin=${cin}` : ''));
  }

  if (session.user.tier !== 'premium') {
    // Free user — redirect to subscriptions with upsell message
    redirect('/subscriptions?reason=ai-chat');
  }

  let companyData = null;
  if (cin) {
    companyData = getCompanyByCin(cin);
  }

  return (
    <ChatInboxClient 
      initialCin={cin} 
      companyData={companyData} 
      credits="Unlimited" 
    />
  );
}
