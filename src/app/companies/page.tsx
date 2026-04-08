import type { Metadata } from 'next';
import { getAllCompanies } from '@/lib/companyDataLoader';
import { CompanyDirectory } from '@/components/companies/CompanyDirectory';

export const metadata: Metadata = {
  title: 'Company Directory — UA Platform',
  description:
    'Browse unlisted Indian companies on UA Platform. Access financials, director networks, cap tables, and more for privately held companies.',
};

export default function CompaniesPage() {
  const companies = getAllCompanies();
  return <CompanyDirectory companies={companies} />;
}
