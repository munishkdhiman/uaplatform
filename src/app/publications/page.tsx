import styles from './page.module.css';
import Link from 'next/link';

const FEATURED = {
  title: 'Tata Capital IPO: What the numbers reveal about India\'s NBFC giant',
  date: '5 Apr 2026',
  sentiment: 'Bullish',
  excerpt: 'With DRHP filed and financials strengthening, Tata Capital is positioned for one of the largest IPOs in India\'s NBFC space. We break down the numbers.',
};

const ARTICLES = [
  { title: 'NSE India: Will 2026 finally be the year?', date: '4 Apr 2026', sentiment: 'Neutral', category: 'IPO Watch' },
  { title: 'HDB Financial\'s path to profitability improvement', date: '3 Apr 2026', sentiment: 'Bullish', category: 'Analysis' },
  { title: 'Solar sector valuations: Are pre-IPO companies overpriced?', date: '2 Apr 2026', sentiment: 'Bearish', category: 'Sector Report' },
  { title: 'Understanding unlisted share taxation in India (2026)', date: '1 Apr 2026', sentiment: 'Neutral', category: 'Education' },
  { title: 'Top 5 pre-IPO companies by governance score', date: '28 Mar 2026', sentiment: 'Bullish', category: 'Research' },
];

function getSentimentColor(s: string) {
  if (s === 'Bullish') return 'var(--color-success)';
  if (s === 'Bearish') return 'var(--color-danger)';
  return 'var(--color-text-muted)';
}

export default function PublicationsPage() {
  return (
    <div className={styles.page}>
      <div className="page-header">
        <h1>Publications</h1>
        <p>Research, analysis, and insights on India&apos;s unlisted market</p>
      </div>

      {/* Featured Article */}
      <div className={styles.featured}>
        <span className={styles.featuredLabel}>FEATURED RESEARCH</span>
        <h2 className={styles.featuredTitle}>{FEATURED.title}</h2>
        <p className={styles.featuredExcerpt}>{FEATURED.excerpt}</p>
        <div className={styles.featuredMeta}>
          <span>{FEATURED.date}</span>
          <span className={styles.sentiment} style={{ color: getSentimentColor(FEATURED.sentiment) }}>● {FEATURED.sentiment}</span>
        </div>
        <Link href="#" className={styles.readMore}>Read full article →</Link>
      </div>

      {/* Article List */}
      <div className={styles.articleList}>
        {ARTICLES.map((a, i) => (
          <Link href="#" key={i} className={styles.articleCard}>
            <div className={styles.articleInfo}>
              <span className={styles.articleCategory}>{a.category}</span>
              <h3 className={styles.articleTitle}>{a.title}</h3>
              <div className={styles.articleMeta}>
                <span>{a.date}</span>
                <span className={styles.sentiment} style={{ color: getSentimentColor(a.sentiment) }}>● {a.sentiment}</span>
              </div>
            </div>
            <span className={styles.articleArrow}>→</span>
          </Link>
        ))}
      </div>

      {/* Newsletter CTA */}
      <div className={styles.newsletter}>
        <h3 className={styles.nlTitle}>📧 Weekly Newsletter</h3>
        <p className={styles.nlDesc}>Get our top picks and market analysis delivered every Monday.</p>
        <div className={styles.nlForm}>
          <input type="email" placeholder="your@email.com" className={styles.nlInput} />
          <button className={styles.nlBtn}>Subscribe</button>
        </div>
      </div>

      <footer className="footer-disclaimer">
        All content is for informational purposes only. Not investment advice. SEBI-registered advisors should be consulted.
      </footer>
    </div>
  );
}
