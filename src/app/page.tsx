import { getAllCompanies } from '@/lib/companyDataLoader';
import { HomeContent } from '@/components/home/HomeContent';

export default function HomePage() {
  const companies = getAllCompanies();
  return <HomeContent companies={companies} />;
}
