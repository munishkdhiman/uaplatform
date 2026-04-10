import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { headers } from 'next/headers';
import styles from './page.module.css';

// Always re-render from disk — never serve a cached version.
// This ensures that admin overrides (indicative price, SWOT, etc.) are
// immediately visible on the CDP without any cache invalidation step.
export const dynamic = 'force-dynamic';
export const revalidate = 0;

import { auth } from '@/auth';
import { getCompanyByCin } from '@/lib/companyDataLoader';
import { mapIdentityBar, mapManagementTeam, mapKeyHighlights } from '@/lib/probeMapper';
import { IdentityBar } from '@/components/cdp/IdentityBar/IdentityBar';
import { CDPContent } from '@/components/cdp/CDPContent/CDPContent';
import type { UserTier } from '@/lib/auth-types';

interface Props {
  params: Promise<{ cin: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { cin } = await params;
  const data = getCompanyByCin(cin);
  if (!data) return { title: 'Company Not Found' };
  return {
    title: data.company.legal_name,
    description: data.description.desc_thousand_char?.substring(0, 160) ?? undefined,
  };
}

export default async function CompanyPage({ params }: Props) {
  // Force no-cache headers so browser/CDN never serves stale HTML
  await headers(); // accessing headers opts the page out of static caching

  const { cin } = await params;
  const data = getCompanyByCin(cin);
  if (!data) notFound();

  // Get session — derive user tier (guest if not logged in)
  const session = await auth();
  const userTier: UserTier = session?.user?.tier ?? 'guest';

  const identityBar = mapIdentityBar(data);
  const { active, past } = mapManagementTeam(data.authorized_signatories);
  const highlights = mapKeyHighlights(data.key_indicators);

  return (
    <div className={styles.page}>
      <IdentityBar data={identityBar} userTier={userTier} indicativePrice={data.indicative_price} />
      <CDPContent data={data} active={active} past={past} highlights={highlights} userTier={userTier} />
    </div>
  );
}
