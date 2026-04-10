import { getPricingPlans } from '@/lib/pricingLoader';
import SubscriptionsClient from './SubscriptionsClient';

export default function SubscriptionsPage() {
  const plans = getPricingPlans();
  return <SubscriptionsClient plans={plans} />;
}
