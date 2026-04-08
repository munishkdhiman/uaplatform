'use client';
import Link from 'next/link';
import styles from './HomeContent.module.css';
import type { CompanyListItem } from '@/lib/probeMapper';

interface HomeContentProps {
  companies: CompanyListItem[];
}

function getInitials(name: string) {
  return name.split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase();
}

export function HomeContent({ companies }: HomeContentProps) {
  return (
    <div className={styles.home}>
      {/* Hero */}
      <section className={styles.hero}>
        <div className={styles.heroContent}>
          <h1 className={styles.heroTitle}>
            India&apos;s Premier<br />
            <span className={styles.heroAccent}>Unlisted Company</span> Intelligence
          </h1>
          <p className={styles.heroSub}>
            Deep-dive into financials, governance, cap tables, and IPO readiness of India&apos;s most promising unlisted companies — powered by AI.
          </p>
          <div className={styles.heroCta}>
            <Link href="/companies" className={styles.ctaPrimary}>
              Explore Companies
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M5 12h14M12 5l7 7-7 7" />
              </svg>
            </Link>
            <Link href="/subscriptions" className={styles.ctaSecondary}>
              View Plans
            </Link>
          </div>
        </div>
        <div className={styles.heroStats}>
          <div className={styles.statCard}>
            <span className={styles.statValue}>{companies.length}</span>
            <span className={styles.statLabel}>Companies Tracked</span>
          </div>
          <div className={styles.statCard}>
            <span className={styles.statValue}>₹12K Cr</span>
            <span className={styles.statLabel}>Combined Capital</span>
          </div>
          <div className={styles.statCard}>
            <span className={styles.statValue}>AI</span>
            <span className={styles.statLabel}>Powered Analysis</span>
          </div>
        </div>
      </section>

      {/* Featured Companies */}
      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>Featured Companies</h2>
          <Link href="/companies" className={styles.viewAll}>View all →</Link>
        </div>
        <div className={styles.companyGrid}>
          {companies.map((c) => (
            <Link key={c.cin} href={`/company/${c.cin}`} className={styles.companyCard}>
              <div className={styles.cardTop}>
                <div className={styles.cardAvatar}>{getInitials(c.legalName)}</div>
                <div className={styles.cardInfo}>
                  <h3 className={styles.cardName}>{c.legalName}</h3>
                  <span className={styles.cardSector}>{c.classification ?? 'Unlisted Company'}</span>
                </div>
              </div>
              <div className={styles.cardMeta}>
                <div className={styles.cardMetaItem}>
                  <span className={styles.cardMetaLabel}>Paid-up Capital</span>
                  <span className={styles.cardMetaValue}>{c.paidUpCapital}</span>
                </div>
                <div className={styles.cardMetaItem}>
                  <span className={styles.cardMetaLabel}>Status</span>
                  <span className={`${styles.cardMetaValue} ${c.activeCompliance?.toLowerCase().includes('active') ? styles.statusActive : ''}`}>
                    {c.activeCompliance ?? '—'}
                  </span>
                </div>
              </div>
              <div className={styles.cardFooter}>
                <span className={styles.cardCin}>{c.cin}</span>
                <span className={styles.cardArrow}>→</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>Why Unlisted Assets?</h2>
        </div>
        <div className={styles.featureGrid}>
          <div className={styles.featureCard}>
            <div className={styles.featureIcon}>📊</div>
            <h3 className={styles.featureTitle}>Deep Financials</h3>
            <p className={styles.featureDesc}>5-year P&L, Balance Sheet, ratios — all from official MCA filings with trend analysis.</p>
          </div>
          <div className={styles.featureCard}>
            <div className={styles.featureIcon}>🤖</div>
            <h3 className={styles.featureTitle}>AI Intelligence</h3>
            <p className={styles.featureDesc}>Gemini-powered company summaries, risk analysis, podcasts, and real-time research.</p>
          </div>
          <div className={styles.featureCard}>
            <div className={styles.featureIcon}>📈</div>
            <h3 className={styles.featureTitle}>IPO Readiness</h3>
            <p className={styles.featureDesc}>Proprietary scoring to assess how close a company is to an IPO — DRHP tracking included.</p>
          </div>
          <div className={styles.featureCard}>
            <div className={styles.featureIcon}>🔔</div>
            <h3 className={styles.featureTitle}>Price Alerts</h3>
            <p className={styles.featureDesc}>Set custom price targets and get notified when indicative prices hit your thresholds.</p>
          </div>
          <div className={styles.featureCard}>
            <div className={styles.featureIcon}>👥</div>
            <h3 className={styles.featureTitle}>Governance & Cap Table</h3>
            <p className={styles.featureDesc}>Director networks, shareholding patterns, major holders — full transparency.</p>
          </div>
          <div className={styles.featureCard}>
            <div className={styles.featureIcon}>💼</div>
            <h3 className={styles.featureTitle}>Live Deals</h3>
            <p className={styles.featureDesc}>Indicative deal flow for unlisted shares — see real-time buy/sell interest from the market.</p>
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className={styles.ctaBanner}>
        <h2 className={styles.ctaBannerTitle}>Ready to discover your next opportunity?</h2>
        <p className={styles.ctaBannerSub}>Join thousands of investors getting early access to India&apos;s most promising unlisted companies.</p>
        <Link href="/register" className={styles.ctaPrimary}>
          Get Started Free
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M5 12h14M12 5l7 7-7 7" />
          </svg>
        </Link>
      </section>

      {/* Footer Disclaimer */}
      <footer className="footer-disclaimer">
        Unlisted Assets is an information and research platform only. Nothing on this page constitutes investment advice, a recommendation, or an offer to buy or sell securities. All financial data is sourced from MCA public filings via Probe42 and may contain errors or omissions. Users must independently verify all information and consult a SEBI-registered investment adviser before making any investment decision. Data powered by Probe42 · Source: MCA public filings.
      </footer>
    </div>
  );
}
