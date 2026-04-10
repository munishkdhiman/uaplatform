import fs from 'fs';
import path from 'path';

export interface PricingTier {
  id: 'free' | 'premium';
  name: string;
  monthlyPrice: number;
  annualPrice: number;
  description: string;
  features: string[];
  cta: string;
  popular: boolean;
  isActive: boolean;
}

const DEFAULT_PRICING: PricingTier[] = [
  {
    id: 'free',
    name: 'Free',
    monthlyPrice: 0,
    annualPrice: 0,
    description: 'Explore unlisted companies with basic access',
    features: [
      'Basic company profiles',
      '1 detailed company view / day',
      '3 price alerts',
      'Limited screener access',
      '5 AI chat messages / session'
    ],
    cta: 'Current Plan',
    popular: false,
    isActive: true
  },
  {
    id: 'premium',
    name: 'Pro',
    monthlyPrice: 399,
    annualPrice: 2499,
    description: 'Full financial access for serious investors',
    features: [
      'Complete financials & ratios',
      'Governance & cap table access',
      'IPO readiness scoring',
      'Peer comparison tool',
      'Unlimited AI chat'
    ],
    cta: 'Start Pro Trial',
    popular: true,
    isActive: true
  }
];

export function getPricingPlans(): PricingTier[] {
  try {
    const settingsDir = path.join(process.cwd(), 'data', 'settings');
    const pricingFile = path.join(settingsDir, 'pricing.json');
    
    if (fs.existsSync(pricingFile)) {
      const data = fs.readFileSync(pricingFile, 'utf8');
      return JSON.parse(data);
    }
  } catch (error) {
    console.error('Error reading pricing.json, falling back to default:', error);
  }
  return DEFAULT_PRICING;
}
