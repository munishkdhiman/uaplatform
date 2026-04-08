'use client';
import { useState } from 'react';
import styles from './page.module.css';

const PLANS = [
  {
    id: 'free',
    name: 'Free',
    monthlyPrice: 0,
    annualPrice: 0,
    badge: '',
    description: 'Explore unlisted companies with basic access',
    features: [
      'Basic company profiles',
      '1 detailed company view / day',
      '3 price alerts',
      'Limited screener access',
      '5 AI chat messages / session',
    ],
    cta: 'Current Plan',
    popular: false,
  },
  {
    id: 'pro',
    name: 'Pro',
    monthlyPrice: 399,
    annualPrice: 2499,
    badge: 'POPULAR',
    description: 'Full financial access for serious investors',
    features: [
      'Complete financials & ratios',
      'Governance & cap table access',
      'IPO readiness scoring',
      'Peer comparison tool',
      '20 price alerts',
      'Unlimited AI chat',
      'Export PDF reports',
      'Priority email support',
    ],
    cta: 'Start Free Trial',
    popular: true,
  },
  {
    id: 'analyst',
    name: 'Analyst',
    monthlyPrice: 999,
    annualPrice: 7999,
    badge: 'ADVANCED',
    description: 'Professional-grade intelligence & API access',
    features: [
      'Everything in Pro',
      'AI chatbot screener',
      'Global benchmarks',
      'API access (50K calls/mo)',
      'Custom PDF reports',
      'Real-time deal alerts',
      'Bulk data export',
      'Dedicated account manager',
      'White-label embed option',
    ],
    cta: 'Start Free Trial',
    popular: false,
  },
];

const TESTIMONIALS = [
  { name: 'Priya S.', role: 'Portfolio Manager, Mumbai', text: 'UA Platform\'s AI summaries save me 3 hours of research per company. The IPO readiness score is incredibly accurate.' },
  { name: 'Rajesh K.', role: 'Angel Investor, Bengaluru', text: 'Finally a proper screener for unlisted shares. The governance data alone is worth the subscription.' },
  { name: 'Ananya M.', role: 'Financial Analyst, Delhi', text: 'The cap table deep-dives and director network mapping are game changers for due diligence.' },
];

const FAQS = [
  { q: 'Can I cancel anytime?', a: 'Yes, you can cancel your subscription at any time. You\'ll continue to have access until the end of your billing period.' },
  { q: 'Is there a free trial?', a: 'Yes! Pro and Analyst plans come with a 7-day free trial. No credit card required to start.' },
  { q: 'What payment methods do you accept?', a: 'We accept all major credit/debit cards, UPI, net banking, and wallets through Razorpay.' },
  { q: 'How is the data sourced?', a: 'All financial data is sourced from official MCA (Ministry of Corporate Affairs) filings via Probe42. We update data within 24 hours of new filings.' },
  { q: 'Can I upgrade or downgrade?', a: 'Absolutely. You can switch plans at any time. When upgrading, you\'ll be charged the prorated difference. When downgrading, the credit will be applied to future billing.' },
];

export default function SubscriptionsPage() {
  const [annual, setAnnual] = useState(true);
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  return (
    <div className={styles.page}>
      {/* Header */}
      <div className={styles.header}>
        <h1 className={styles.title}>Choose your plan</h1>
        <p className={styles.subtitle}>Unlock premium insights on India&apos;s most promising unlisted companies</p>
        <div className={styles.toggle}>
          <button
            className={`${styles.toggleBtn} ${!annual ? styles.toggleActive : ''}`}
            onClick={() => setAnnual(false)}
          >
            Monthly
          </button>
          <button
            className={`${styles.toggleBtn} ${annual ? styles.toggleActive : ''}`}
            onClick={() => setAnnual(true)}
          >
            Annual
            <span className={styles.saveBadge}>Save 38%</span>
          </button>
        </div>
      </div>

      {/* Plans */}
      <div className={styles.plansGrid}>
        {PLANS.map((plan) => (
          <div key={plan.id} className={`${styles.planCard} ${plan.popular ? styles.planPopular : ''}`}>
            {plan.badge && (
              <span className={`${styles.planBadge} ${plan.popular ? styles.planBadgePopular : ''}`}>
                {plan.badge}
              </span>
            )}
            <h3 className={styles.planName}>{plan.name}</h3>
            <p className={styles.planDesc}>{plan.description}</p>
            <div className={styles.planPrice}>
              <span className={styles.priceAmount}>
                ₹{annual ? plan.annualPrice : plan.monthlyPrice}
              </span>
              <span className={styles.pricePeriod}>
                {plan.monthlyPrice === 0 ? '/forever' : annual ? '/year' : '/month'}
              </span>
            </div>
            {annual && plan.annualPrice > 0 && (
              <p className={styles.priceMonthly}>≈ ₹{Math.round(plan.annualPrice / 12)}/month</p>
            )}
            <button
              className={`${styles.planCta} ${plan.popular ? styles.planCtaPopular : ''}`}
              disabled={plan.id === 'free'}
            >
              {plan.cta}
            </button>
            <ul className={styles.featureList}>
              {plan.features.map((f, i) => (
                <li key={i} className={styles.featureItem}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                  {f}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      {/* Testimonials */}
      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>What investors are saying</h2>
        <div className={styles.testimonialGrid}>
          {TESTIMONIALS.map((t, i) => (
            <div key={i} className={styles.testimonialCard}>
              <p className={styles.testimonialText}>&ldquo;{t.text}&rdquo;</p>
              <div className={styles.testimonialAuthor}>
                <div className={styles.testimonialAvatar}>{t.name[0]}</div>
                <div>
                  <p className={styles.testimonialName}>{t.name}</p>
                  <p className={styles.testimonialRole}>{t.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Frequently asked questions</h2>
        <div className={styles.faqList}>
          {FAQS.map((faq, i) => (
            <div key={i} className={styles.faqItem}>
              <button className={styles.faqQuestion} onClick={() => setOpenFaq(openFaq === i ? null : i)}>
                {faq.q}
                <svg
                  width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
                  style={{ transform: openFaq === i ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }}
                >
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </button>
              {openFaq === i && (
                <p className={styles.faqAnswer}>{faq.a}</p>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Footer Disclaimer */}
      <footer className="footer-disclaimer">
        Unlisted Assets is an information and research platform only. Nothing on this page constitutes investment advice, a recommendation, or an offer to buy or sell securities.
      </footer>
    </div>
  );
}
