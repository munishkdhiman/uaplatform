import { getAllCompanies } from '@/lib/companyDataLoader';
import { HomeContent } from '@/components/home/HomeContent';
import { getPricingPlans } from '@/lib/pricingLoader';

export default function HomePage() {
  const companies = getAllCompanies();
  const pricing = getPricingPlans();
  return <HomeContent companies={companies} pricing={pricing} />;
}
