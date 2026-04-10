import styles from './SWOTAnalysis.module.css';

export interface SWOTData {
  strengths: string[];
  weaknesses: string[];
  opportunities: string[];
  threats: string[];
}

// Temporary default data if none exists, mirroring design.html
const DEFAULT_SWOT: SWOTData = {
  strengths: [
    'Part of established Corporation group',
    'Multi-brand dealership portfolio',
    'Active compliance status maintained',
    'No bureau defaults recorded',
    'Strong management with extensive industry network'
  ],
  weaknesses: [
    'Severe accumulated losses (negative reserves)',
    'Extremely high debt-to-equity ratio',
    'Revenue decline in recent FY',
    'Consistently loss-making operations',
    'GST and EPF payment delays',
    'High outstanding charges'
  ],
  opportunities: [
    'Growing automotive market in the region',
    'Electric vehicle segment expansion',
    'After-sales service revenue potential',
    'Group restructuring and turnaround possibilities'
  ],
  threats: [
    'Negative equity position - technically insolvent',
    'High debt burden and interest costs',
    'Intense competition in retail',
    'Economic slowdown impacting sales',
    'Legal cases on record',
    'Lender pressure due to multiple charges'
  ]
};

export function SWOTAnalysis({ swot = DEFAULT_SWOT }: { swot?: SWOTData | null }) {
  if (!swot) return null;

  // Guard every field — ai_swot from overrides may be partial
  const strengths     = swot.strengths     ?? [];
  const weaknesses    = swot.weaknesses    ?? [];
  const opportunities = swot.opportunities ?? [];
  const threats       = swot.threats       ?? [];

  // Show default if all are empty (no override yet)
  const empty = strengths.length === 0 && weaknesses.length === 0 &&
                opportunities.length === 0 && threats.length === 0;
  const data = empty ? DEFAULT_SWOT : { strengths, weaknesses, opportunities, threats };

  return (
    <div className={styles.swotGrid} id="swot-analysis">
      
      <div className={`${styles.swotBox} ${styles.strengths}`}>
        <h4 className={styles.boxTitle}><span className={styles.icon}>+</span> Strengths</h4>
        <ul className={styles.list}>{data.strengths.map((item, i) => <li key={i}>{item}</li>)}</ul>
      </div>

      <div className={`${styles.swotBox} ${styles.weaknesses}`}>
        <h4 className={styles.boxTitle}><span className={styles.icon}>−</span> Weaknesses</h4>
        <ul className={styles.list}>{data.weaknesses.map((item, i) => <li key={i}>{item}</li>)}</ul>
      </div>

      <div className={`${styles.swotBox} ${styles.opportunities}`}>
        <h4 className={styles.boxTitle}><span className={styles.icon}>💡</span> Opportunities</h4>
        <ul className={styles.list}>{data.opportunities.map((item, i) => <li key={i}>{item}</li>)}</ul>
      </div>

      <div className={`${styles.swotBox} ${styles.threats}`}>
        <h4 className={styles.boxTitle}><span className={styles.icon}>⚠️</span> Threats</h4>
        <ul className={styles.list}>{data.threats.map((item, i) => <li key={i}>{item}</li>)}</ul>
      </div>

    </div>
  );
}
