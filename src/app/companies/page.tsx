import type { Metadata } from 'next';
import {
  getAllCompanies,
  getScreenerData,
  getLatestNews,
  getIPOPipeline,
  getOwnershipData,
} from '@/lib/companyDataLoader';
import { DiscoverPage } from '@/components/companies/DiscoverPage';

export const metadata: Metadata = {
  title: 'Discover — Unlisted Assets',
  description:
    'Your personalised dashboard for India\'s unlisted market. Browse companies, track IPO pipelines, and filter by financials, sector, and ownership.',
};

export default function CompaniesPage() {
  const companies  = getAllCompanies();
  const screener   = getScreenerData();
  const news       = getLatestNews(6);
  const ipoPipeline = getIPOPipeline(6);
  const ownership  = getOwnershipData();
  return (
    <DiscoverPage
      companies={companies}
      screener={screener}
      news={news}
      ipoPipeline={ipoPipeline}
      ownership={ownership}
    />
  );
}
