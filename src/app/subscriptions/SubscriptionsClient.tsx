'use client';
import { useState } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
// @ts-ignore
import { load } from '@cashfreepayments/cashfree-js';
import styles from './page.module.css';

import type { PricingTier } from '@/lib/pricingLoader';

const TESTIMONIALS = [
  { name: 'Priya S.', role: 'Portfolio Manager, Mumbai', text: "UA Platform's AI summaries save me 3 hours of research per company. The IPO readiness score is incredibly accurate." },
  { name: 'Rajesh K.', role: 'Angel Investor, Bengaluru', text: 'Finally a proper screener for unlisted shares. The governance data alone is worth the subscription.' },
  { name: 'Ananya M.', role: 'Financial Analyst, Delhi', text: 'The cap table deep-dives and director network mapping are game changers for due diligence.' },
];

const FAQS = [
  { q: 'Can I cancel anytime?', a: "Yes, you can cancel your subscription at any time. You'll continue to have access until the end of your billing period." },
  { q: 'Is there a free trial?', a: 'Yes! The Pro plan comes with a 7-day free trial. No credit card required to start.' },
  { q: 'What payment methods do you accept?', a: 'We use Cashfree Payments, enabling UPI, Cards, Netbanking, and Wallets.' },
  { q: 'How is the data sourced?', a: 'All financial data is sourced from official MCA (Ministry of Corporate Affairs) filings via Probe42. We update data within 24 hours of new filings.' },
  { q: 'Can I upgrade or downgrade?', a: "Absolutely. You can switch plans at any time. When upgrading, you'll be charged the prorated difference. When downgrading, the credit will be applied to future billing." },
];

interface SubscriptionsClientProps {
  plans: PricingTier[];
}

export default function SubscriptionsClient({ plans }: SubscriptionsClientProps) {
  const [annual, setAnnual] = useState(true);
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [processing, setProcessing] = useState<string | null>(null);
  const { update } = useSession();
  const router = useRouter();

  const handleSubscribe = async (planId: string) => {
    setProcessing(planId);
    
    try {
      // 1. Initialize Cashfree Native SDK instance
      const cashfree = await load({
        mode: "sandbox", 
      });

      if (!cashfree) throw new Error('Cashfree SDK failed to load');

      // 2. Fetch Payment Session from Backend
      const res = await fetch('/api/payments/cashfree/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ planId, isAnnual: annual })
      });

      const data = await res.json();

      if (!res.ok) {
         alert(data.error || 'Failed to initialize payment.');
         setProcessing(null);
         return;
      }

      // 3. Initiate Cashfree UI overlay
      const checkoutOptions = {
         paymentSessionId: data.paymentSessionId,
         redirectTarget: "_modal"
      };

      await cashfree.checkout(checkoutOptions);

      // 4. Verification Check loop following modal close
      const verifyRes = await fetch('/api/payments/cashfree/verify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ orderId: data.orderId })
      });

      const verifyData = await verifyRes.json();

      if (verifyData.success) {
          await update({ tier: verifyData.tier });
          alert(verifyData.message);
          router.push('/companies'); // Route to search dashboard following success
      } else {
          console.log(`Payment incomplete. Status: ${verifyData.status}`);
      }

    } catch(err) {
      console.error(err);
      alert('An unexpected error occurred building the payment overlay.');
    } finally {
      setProcessing(null);
    }
  };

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
        {plans.map((plan) => (
          <div key={plan.id} className={`${styles.planCard} ${plan.popular ? styles.planPopular : ''}`}>
            {plan.popular && (
              <span className={`${styles.planBadge} ${styles.planBadgePopular}`}>
                POPULAR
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
              disabled={plan.id === 'free' || processing !== null}
              onClick={() => handleSubscribe(plan.id)}
            >
              {processing === plan.id ? 'Loading Secure Gateway...' : plan.cta}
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
