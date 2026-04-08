import type { Metadata } from 'next';
import { getScreenerData } from '@/lib/companyDataLoader';
import { ScreenerContent } from '@/components/screener/ScreenerContent';

export const metadata: Metadata = {
  title: 'Screener — Filter & Compare Unlisted Companies',
  description:
    'Screen unlisted Indian companies by revenue, profitability, ROE, debt ratios, compliance status, and Probe financial health scores.',
};

export const dynamic = 'force-dynamic';

export default function ScreenerPage() {
  const data = getScreenerData();
  return <ScreenerContent data={data} />;
}
