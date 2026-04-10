import { getPricingPlans } from '@/lib/pricingLoader';
import PricingAdminClient from './PricingAdminClient';

export default function PricingAdminPage() {
  const plans = getPricingPlans();
  return <PricingAdminClient initialPlans={plans} />;
}
