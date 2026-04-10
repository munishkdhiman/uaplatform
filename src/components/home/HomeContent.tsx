'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import styles from './HomeContent.module.css';
import type { CompanyListItem } from '@/lib/companyDataLoader';
import type { PricingTier } from '@/lib/pricingLoader';

interface HomeContentProps {
  companies: CompanyListItem[];
  pricing: PricingTier[];
}

const MARQUEE_ITEMS = [
  { label: 'MCA-Sourced Data',      color: 'var(--color-primary)' },
  { label: '1,049+ Companies',       color: 'var(--color-secondary)' },
  { label: 'AI Research Analyst',    color: 'var(--color-tertiary)' },
  { label: 'Probe42 Integration',    color: 'var(--color-success)' },
  { label: 'Citation-Linked',        color: 'var(--color-primary)' },
  { label: 'IPO Readiness Scores',   color: 'var(--color-secondary)' },
  { label: '5-Year Financials',      color: 'var(--color-tertiary)' },
  { label: 'Risk Intelligence',      color: 'var(--color-success)' },
];

const FEATURES = [
  {
    icon: '◎', color: 'var(--color-primary)', bg: 'var(--color-primary-dim)',
    title: 'UA IPO Score',
    desc: 'Proprietary 0–100 score across financial health, governance, compliance, and market signals. Click to reveal the full calculation tree.',
    border: 'var(--color-primary)',
  },
  {
    icon: '⟐', color: 'var(--color-secondary)', bg: 'var(--color-secondary-dim)',
    title: '5-Year Financials',
    desc: 'Complete P&L, balance sheet, and cash flow statements — auto-refreshed from MCA filings. Every number cites its filing source.',
    border: 'var(--color-secondary)',
  },
  {
    icon: '✦', color: 'var(--color-tertiary)', bg: 'var(--color-tertiary-dim)',
    title: 'AI Research Analyst',
    desc: 'Ask anything about any company. The AI cites every claim with MCA filing sources so you can verify before investing.',
    border: 'var(--color-tertiary)',
  },
  {
    icon: '⚑', color: 'var(--color-danger)', bg: 'var(--color-danger-dim)',
    title: 'Risk Intelligence',
    desc: 'Automated flags for related-party transactions, auditor changes, delayed filings, and compliance lapses — surface what others hide.',
    border: 'var(--color-danger)',
  },
  {
    icon: '◈', color: 'var(--color-tertiary)', bg: 'var(--color-tertiary-dim)',
    title: 'IPO Tracker & Smart Screener',
    desc: 'Real-time DRHP status, SEBI filings, and BRLM details. Filter 1,049+ companies by sector, ratios, governance scores, and IPO readiness.',
    border: 'var(--color-tertiary)',
  },
];

const STEPS = [
  { n: '1', title: 'Discover',  desc: 'Browse the screener. Filter by sector, financials, or governance.',            color: 'var(--color-primary)' },
  { n: '2', title: 'Research',  desc: '5-year financials, risk flags, peer comparisons — all linked to MCA sources.', color: 'var(--color-secondary)' },
  { n: '3', title: 'Ask AI',    desc: 'Query the analyst. Get cited, verifiable answers in seconds.',                  color: 'var(--color-tertiary)' },
  { n: '4', title: 'Transact',  desc: 'Express interest, connect with counterparties, close with brokerage support.',  color: 'var(--color-success)' },
];

const AI_BULLETS = [
  { icon: '✦', color: 'var(--color-tertiary)', bg: 'var(--color-tertiary-dim)', title: 'Citation-linked answers', desc: 'Every financial claim cites its MCA filing — AOC-4, MGT-7, or Board Resolution. Click to verify at source.' },
  { icon: '⟐', color: 'var(--color-secondary)', bg: 'var(--color-secondary-dim)', title: 'Peer comparisons', desc: 'Compare any unlisted company with its listed peers across revenue, profitability, valuation, and governance.' },
  { icon: '◎', color: 'var(--color-primary)', bg: 'var(--color-primary-dim)', title: 'Score breakdown', desc: 'Ask for any UA IPO Score explanation — the AI shows the full calculation tree with component weights.' },
  { icon: '⚑', color: 'var(--color-danger)', bg: 'var(--color-danger-dim)', title: 'Risk analysis', desc: 'Surface related-party transactions, auditor changes, compliance delays, and governance gaps before you invest.' },
];

// Plans removed, fetched dynamically.

export function HomeContent({ companies, pricing }: HomeContentProps) {
  // Reveal on scroll
  const revealRefs = useRef<HTMLElement[]>([]);
  const [revealed, setRevealed] = useState<Set<number>>(new Set());

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const idx = Number((entry.target as HTMLElement).dataset.rv);
            setRevealed((prev) => new Set([...prev, idx]));
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -40px 0px' }
    );
    revealRefs.current.forEach((el) => el && observer.observe(el));
    return () => observer.disconnect();
  }, []);

  function rv(idx: number): string {
    return `${styles.rv} ${revealed.has(idx) ? styles.v : ''}`;
  }
  function ref(idx: number) {
    return (el: HTMLElement | null) => {
      if (el) {
        el.dataset.rv = String(idx);
        revealRefs.current[idx] = el;
      }
    };
  }

  // Live stats for hero card — pick first company
  const hero = companies[0];
  const count = companies.length;

  // Screener preview — first 5
  const preview = companies.slice(0, 5);

  return (
    <div className={styles.home}>

      {/* ══ HERO ══ */}
      <section className={styles.hero}>
        {/* Ambient glows */}
        <div className={styles.heroGlow1} aria-hidden />
        <div className={styles.heroGlow2} aria-hidden />

        <div className={`${styles.w} ${styles.heroGrid}`}>
          {/* Left */}
          <div>
            <div className={`${styles.eyebrow} ${rv(0)}`} ref={ref(0)}>
              <span className={styles.eyebrowDot} />
              Early Access
            </div>
            <h1 className={`${styles.heroTitle} ${rv(1)}`} ref={ref(1)}>
              Research unlisted stocks with real{' '}
              <em className={styles.heroAccent}>intelligence</em>
            </h1>
            <p className={`${styles.heroBody} ${rv(2)}`} ref={ref(2)}>
              India's first AI-powered platform for pre-IPO stock research. MCA-sourced
              financials, proprietary scoring, and an AI analyst that cites every claim.
            </p>
            <div className={`${styles.heroActs} ${rv(3)}`} ref={ref(3)}>
              <Link href="/companies" className={`${styles.btn} ${styles.btnPrimary}`}>
                Start Researching →
              </Link>
              <Link href="/companies" className={`${styles.btn} ${styles.btnGhost}`}>
                View Screener
              </Link>
            </div>
            <p className={`${styles.heroNote} ${rv(4)}`} ref={ref(4)}>
              Free forever · No credit card · All financial data included
            </p>
          </div>

          {/* Right — Hero card */}
          <div className={`${styles.heroVis} ${rv(4)}`} ref={ref(4)}>
            <div className={styles.floatBadge1} aria-hidden>IPO Ready</div>
            <div className={styles.floatBadge2} aria-hidden>+22.0% ↑</div>
            <div className={styles.floatBadge3} aria-hidden>✦ AI Scored</div>

            <div className={styles.heroCard}>
              <div className={styles.heroCardHeader}>
                <span className={styles.heroCardName}>
                  {hero ? hero.legalName.split(' ').slice(0,3).join(' ') : 'Tata Capital Ltd'}
                </span>
                <span className={styles.heroCardTag}>Unlisted</span>
              </div>
              <div className={styles.heroCardBody}>
                {/* Score ring */}
                <div className={styles.scoreRow}>
                  <div className={styles.scoreRing} role="img" aria-label="Score 78">
                    <svg viewBox="0 0 72 72" width="72" height="72" style={{ transform: 'rotate(-90deg)' }}>
                      <circle className={styles.ringTrack} cx="36" cy="36" r="30" />
                      <circle className={styles.ringBar} cx="36" cy="36" r="30"
                        style={{ stroke: 'var(--color-success)', strokeDashoffset: 42 }} />
                    </svg>
                    <div className={`${styles.ringNum} ${styles.cg}`}>78</div>
                  </div>
                  <div>
                    <div className={styles.scoreLbl}>UA IPO Score</div>
                    <div className={styles.scoreDesc}>Strong financials · Governance moderate · Auditor clean</div>
                  </div>
                </div>

                {/* Mini stats */}
                <div className={styles.miniGrid}>
                  <div className={styles.miniStat}>
                    <div className={styles.miniVal}>₹1,050</div>
                    <div className={styles.miniLbl}>CMP</div>
                  </div>
                  <div className={styles.miniStat}>
                    <div className={`${styles.miniVal} ${styles.cg}`}>₹18,420 Cr</div>
                    <div className={styles.miniLbl}>Revenue</div>
                  </div>
                  <div className={styles.miniStat}>
                    <div className={styles.miniVal}>6.8×</div>
                    <div className={styles.miniLbl}>D/E Ratio</div>
                  </div>
                </div>

                {/* Rows */}
                <div className={styles.dataRow}>
                  <span className={styles.dataRowL}>Governance</span>
                  <span className={`${styles.dataRowV} ${styles.cw}`}>65 — Moderate</span>
                </div>
                <div className={styles.dataRow}>
                  <span className={styles.dataRowL}>Auditor Status</span>
                  <span className={`${styles.dataRowV} ${styles.cg}`}>Clean ✓</span>
                </div>
                <div className={styles.dataRow}>
                  <span className={styles.dataRowL}>DRHP Filed</span>
                  <span className={`${styles.dataRowV} ${styles.cr}`}>No</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ══ MARQUEE ══ */}
      <div className={styles.marquee} aria-hidden>
        <div className={styles.marqueeTrack}>
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, i) => (
            <span key={i} className={styles.marqueeItem}>
              <span className={styles.marqueeDot} style={{ background: item.color }} />
              {item.label}
            </span>
          ))}
        </div>
      </div>

      {/* ══ TRUST ══ */}
      <section className={`${styles.trust} ${rv(10)}`} ref={ref(10)}>
        <div className={`${styles.w} ${styles.trustRow}`}>
          <div className={styles.trustItem}>
            <div className={styles.trustNum} style={{ color: 'var(--color-primary)' }}>{count}+</div>
            <div className={styles.trustLbl}>Unlisted Companies</div>
          </div>
          <div className={styles.trustSep} />
          <div className={styles.trustItem}>
            <div className={styles.trustNum} style={{ color: 'var(--color-secondary)' }}>15+</div>
            <div className={styles.trustLbl}>Data Sheets Per Company</div>
          </div>
          <div className={styles.trustSep} />
          <div className={styles.trustItem}>
            <div className={styles.trustNum} style={{ color: 'var(--color-tertiary)' }}>MCA</div>
            <div className={styles.trustLbl}>Sourced &amp; Verified</div>
          </div>
          <div className={styles.trustSep} />
          <div className={styles.trustItem}>
            <div className={`${styles.trustNum} ${styles.cg}`}>Free</div>
            <div className={styles.trustLbl}>All Financial Data</div>
          </div>
        </div>
      </section>
      <div className={styles.w}><div className={styles.divider} /></div>

      {/* ══ FEATURES ══ */}
      <section className={styles.sec} id="features">
        <div className={styles.w}>
          <div className={`${styles.chip} ${rv(20)}`} ref={ref(20)} style={{ color: 'var(--color-primary)' }}>Features</div>
          <h2 className={`${styles.sh} ${rv(21)}`} ref={ref(21)}>
            The research unlisted stocks <em className={styles.shAc}>deserve</em>
          </h2>
          <p className={`${styles.sp} ${rv(22)}`} ref={ref(22)}>
            Every data point sourced from MCA filings. Every AI insight cites its origin.
            Verified intelligence — not guesswork.
          </p>

          <div className={styles.bento}>
            {FEATURES.map((f, i) => (
              <div
                key={i}
                className={`${styles.bc} ${rv(23 + i)}`}
                ref={ref(23 + i)}
                style={{ ['--bc-top' as string]: f.border }}
              >
                <div className={styles.bcIco} style={{ background: f.bg, color: f.color }}>{f.icon}</div>
                <div className={styles.bcT}>{f.title}</div>
                <div className={styles.bcD}>{f.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>
      <div className={styles.w}><div className={styles.divider} /></div>

      {/* ══ HOW IT WORKS ══ */}
      <section className={styles.sec}>
        <div className={styles.w} style={{ textAlign: 'center' }}>
          <div className={`${styles.chip} ${rv(30)}`} ref={ref(30)} style={{ color: 'var(--color-secondary)' }}>How It Works</div>
          <h2 className={`${styles.sh} ${rv(31)}`} ref={ref(31)} style={{ margin: '0 auto' }}>
            Discovery to <em className={styles.shAc2}>decision</em> in four steps
          </h2>
        </div>
        <div className={styles.w}>
          <div className={styles.steps}>
            {STEPS.map((s, i) => (
              <div key={i} className={`${styles.step} ${rv(32 + i)}`} ref={ref(32 + i)}>
                <div className={styles.stepN} style={{ color: s.color, ['--sn-border' as string]: s.color }}>{s.n}</div>
                <div className={styles.stepT}>{s.title}</div>
                <div className={styles.stepD}>{s.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>
      <div className={styles.w}><div className={styles.divider} /></div>

      {/* ══ AI ══ */}
      <section className={styles.aiWrap} id="ai">
        <div className={styles.w}>
          <div className={`${styles.chip} ${rv(40)}`} ref={ref(40)} style={{ color: 'var(--color-tertiary)' }}>AI Intelligence</div>
          <h2 className={`${styles.sh} ${rv(41)}`} ref={ref(41)}>
            An analyst that <em className={styles.shAc3}>cites</em> every claim
          </h2>
          <p className={`${styles.sp} ${rv(42)}`} ref={ref(42)}>
            Not a generic chatbot. A financial research assistant purpose-built for the Indian
            unlisted market.
          </p>

          <div className={styles.aiGrid}>
            {/* Chat mockup */}
            <div className={`${rv(43)}`} ref={ref(43)}>
              <div className={styles.chat}>
                <div className={styles.chatTitle}>
                  <span className={styles.chatIco}>✦</span>
                  AI Research Analyst
                </div>
                <div className={styles.chatBody}>
                  <div className={styles.msgU}>How does Tata Capital compare with listed NBFCs?</div>
                  <div className={styles.msgA}>
                    <strong>Revenue ₹18,420 Cr in FY25</strong>
                    <span className={`${styles.cite} ${styles.citeS}`}>AOC-4</span>
                    , top quartile among Indian NBFCs. Growth of{' '}
                    <strong>+22.0% YoY</strong>
                    <span className={`${styles.cite} ${styles.citeT}`}>Probe42</span>{' '}
                    outpaced the sector median of 16.4%.
                  </div>
                  <div className={styles.msgU}>What are the key risks?</div>
                  <div className={styles.msgA}>
                    <strong>D/E ratio of 6.8×</strong> exceeds NBFC median of 4.2×.{' '}
                    <strong>Governance score 65</strong>
                    <span className={`${styles.cite} ${styles.citeP}`}>UA Score</span>{' '}
                    — independent directors at 33% vs recommended 50%.
                  </div>
                </div>
                <div className={styles.chatInput}>
                  <input type="text" placeholder="Ask about any unlisted company..." readOnly aria-label="Chat input preview" />
                  <Link href="/chat" className={styles.chatSend} aria-label="Go to AI chat">↑</Link>
                </div>
              </div>
            </div>

            {/* Bullets */}
            <div className={`${styles.aiList} ${rv(44)}`} ref={ref(44)}>
              {AI_BULLETS.map((b, i) => (
                <div key={i} className={styles.aiItem}>
                  <div className={styles.aiIco} style={{ background: b.bg, color: b.color }}>{b.icon}</div>
                  <div>
                    <div className={styles.aiT}>{b.title}</div>
                    <div className={styles.aiD}>{b.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ══ SCREENER PREVIEW ══ */}
      <section className={styles.sec} id="screener">
        <div className={styles.w} style={{ textAlign: 'center' }}>
          <div className={`${styles.chip} ${rv(50)}`} ref={ref(50)} style={{ color: 'var(--color-secondary)' }}>Screener</div>
          <h2 className={`${styles.sh} ${rv(51)}`} ref={ref(51)} style={{ margin: '0 auto' }}>
            Every unlisted company. <em className={styles.shAc2}>One view.</em>
          </h2>
          <p className={`${styles.sp} ${styles.spCen} ${rv(52)}`} ref={ref(52)}>
            Filter by sector, health, IPO readiness, and 50+ data points. All financial data
            is free — always.
          </p>
        </div>
        <div className={styles.w}>
          <div className={`${styles.screenerCard} ${rv(53)}`} ref={ref(53)}>
            <div className={styles.screenerHeader}>
              <span className={styles.screenerTitle}>{count} Companies</span>
              <div className={styles.pills}>
                <Link href="/companies" className={`${styles.pill} ${styles.pillOn}`}>All Sectors</Link>
                <Link href="/companies?sector=Financial" className={styles.pill}>Financial</Link>
                <Link href="/companies?sector=Technology" className={styles.pill}>Technology</Link>
              </div>
            </div>
            <div style={{ overflowX: 'auto' }}>
              <table className={styles.table} aria-label="Company screener preview">
                <thead>
                  <tr>
                    <th>Company</th>
                    <th>State</th>
                    <th>Status</th>
                    <th>Paid-up Capital</th>
                    <th>Since</th>
                  </tr>
                </thead>
                <tbody>
                  {preview.map((c) => (
                    <tr key={c.cin}>
                      <td>
                        <Link href={`/company/${c.cin}`} className={styles.scLink}>
                          <div className={styles.scName}>{c.legalName}</div>
                          <div className={styles.scSector}>{c.classification ?? 'Unlisted Company'}</div>
                        </Link>
                      </td>
                      <td><span className={styles.tdMono}>{c.state ?? '—'}</span></td>
                      <td>
                        <span className={`${styles.badge} ${
                          c.activeCompliance?.toLowerCase().includes('active')
                            ? styles.badgeGreen
                            : styles.badgeGrey
                        }`}>
                          {c.activeCompliance ?? '—'}
                        </span>
                      </td>
                      <td><span className={styles.tdMono}>{c.paidUpCapital}</span></td>
                      <td><span className={styles.tdMono}>{c.incorporationDate}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className={styles.screenerFooter}>
              <Link href="/companies" className={`${styles.btn} ${styles.btnGhost} ${styles.btnSm}`}>
                View all {count} companies →
              </Link>
            </div>
          </div>
        </div>
      </section>
      <div className={styles.w}><div className={styles.divider} /></div>

      {/* ══ PRICING ══ */}
      <section className={styles.sec} id="pricing">
        <div className={styles.w} style={{ textAlign: 'center' }}>
          <div className={`${styles.chip} ${rv(60)}`} ref={ref(60)} style={{ color: 'var(--color-primary)' }}>Pricing</div>
          <h2 className={`${styles.sh} ${rv(61)}`} ref={ref(61)} style={{ margin: '0 auto' }}>
            Financial data is free. <em className={styles.shAc}>Intelligence</em> is premium.
          </h2>
          <p className={`${styles.sp} ${styles.spCen} ${rv(62)}`} ref={ref(62)}>
            All company financials and screener access are free. AI features and advanced
            analytics on premium plans.
          </p>
        </div>
        <div className={styles.w}>
          <div className={styles.pricing}>
            {pricing.map((p, i) => (
              <div
                key={i}
                className={`${styles.plan} ${p.popular ? styles.planPop : ''} ${rv(63 + i)}`}
                ref={ref(63 + i)}
              >
                {p.popular && <div className={styles.planPopBadge}>Most Popular</div>}
                <div className={styles.planName}>{p.name}</div>
                <div className={styles.planDesc}>{p.description}</div>
                <div className={styles.planPrice}>{p.monthlyPrice === 0 ? '₹0' : `₹${p.monthlyPrice}`}</div>
                <div className={styles.planPer}>{p.monthlyPrice === 0 ? 'Free forever' : 'per month'}</div>
                <ul className={styles.planFeatures}>
                  {p.features.map((f, j) => <li key={j}>{f}</li>)}
                </ul>
                <Link
                  href={p.monthlyPrice === 0 ? '/register' : '/subscriptions'}
                  className={`${styles.planBtn} ${
                    p.popular ? styles.planBtnPrimary
                    : styles.planBtnGhost
                  }`}
                >
                  {p.monthlyPrice === 0 ? 'Get Started Free' : 'Upgrade to Premium'}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>
      <div className={styles.w}><div className={styles.divider} /></div>

      {/* ══ CTA BANNER ══ */}
      <section className={styles.ctaSec}>
        <div className={styles.ctaGlow} aria-hidden />
        <div className={styles.w} style={{ textAlign: 'center' }}>
          <h2 className={`${styles.ctaTitle} ${rv(70)}`} ref={ref(70)}>
            Stop guessing. Start <em className={styles.shAc}>researching.</em>
          </h2>
          <p className={`${styles.ctaBody} ${rv(71)}`} ref={ref(71)}>
            Join investors and analysts already using verified, AI-powered intelligence for
            smarter decisions in India's unlisted market.
          </p>
          <div className={`${styles.ctaBtns} ${rv(72)}`} ref={ref(72)}>
            <Link href="/register" className={`${styles.btn} ${styles.btnPrimary}`}>
              Create Free Account →
            </Link>
            <Link href="/companies" className={`${styles.btn} ${styles.btnSecondary}`}>
              Explore Screener
            </Link>
          </div>
          <p className={`${styles.ctaFine} ${rv(73)}`} ref={ref(73)}>
            No credit card required · All financial data is free · Cancel anytime
          </p>
        </div>
      </section>

      {/* ══ FOOTER ══ */}
      <footer className={styles.footer}>
        <div className={styles.w}>
          <div className={styles.footerGrid}>
            <div className={styles.footerBrand}>
              <div className={styles.footerBrandName}>
                <div className={styles.footerLogo}>UA</div>
                Unlisted Assets
              </div>
              <div className={styles.footerBrandText}>
                India's first AI-powered research platform for unlisted and pre-IPO stocks.
                MCA-sourced data. Citation-linked AI. Free financial data for everyone.
              </div>
            </div>
            <nav className={styles.footerCol} aria-label="Platform">
              <h4>Platform</h4>
              <ul>
                <li><Link href="/companies">Screener</Link></li>
                <li><Link href="/companies">IPO Tracker</Link></li>
                <li><Link href="/chat">AI Research</Link></li>
                <li><Link href="/deals">Live Deals</Link></li>
              </ul>
            </nav>
            <nav className={styles.footerCol} aria-label="Resources">
              <h4>Resources</h4>
              <ul>
                <li><Link href="#">Glossary</Link></li>
                <li><Link href="#">Research Reports</Link></li>
                <li><Link href="/publications">Publications</Link></li>
                <li><Link href="#">API Docs</Link></li>
              </ul>
            </nav>
            <nav className={styles.footerCol} aria-label="Company">
              <h4>Company</h4>
              <ul>
                <li><Link href="#">About</Link></li>
                <li><Link href="#">Careers</Link></li>
                <li><Link href="#">Contact</Link></li>
                <li><Link href="#">Press</Link></li>
              </ul>
            </nav>
          </div>
          <div className={styles.footerBottom}>
            <span className={styles.footerCopy}>© 2026 Unlisted Assets. All rights reserved.</span>
            <div className={styles.footerLinks}>
              <Link href="#">Privacy</Link>
              <Link href="#">Terms</Link>
              <Link href="#">Disclaimer</Link>
            </div>
          </div>
          <p className={styles.footerDisclaimer}>
            Unlisted Assets is an information and research platform only. Nothing on this page constitutes investment advice, a recommendation, or an offer to buy or sell securities. All financial data is sourced from MCA public filings via Probe42 and may contain errors or omissions. Data powered by Probe42 · Source: MCA public filings.
          </p>
        </div>
      </footer>

    </div>
  );
}
