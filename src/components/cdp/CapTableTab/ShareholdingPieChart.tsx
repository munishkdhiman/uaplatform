import styles from './ShareholdingPieChart.module.css';
import type { ShareholdingSummaryMapped } from '@/lib/probeMapper';

interface ShareholdingPieChartProps {
  summary: ShareholdingSummaryMapped | null;
}

export function ShareholdingPieChart({ summary }: ShareholdingPieChartProps) {
  if (!summary) {
    return (
      <div className={styles.card}>
        <p className={styles.title}>Shareholding</p>
        <p className="text-muted" style={{ fontSize: '0.82rem' }}>No data</p>
      </div>
    );
  }

  // Build CSS conic-gradient for donut chart
  let cumulative = 0;
  const segments = summary.pieData.map((seg) => {
    const start = cumulative;
    cumulative += seg.percentage;
    return { ...seg, start, end: cumulative };
  });

  const conicParts = segments.map((s) => `${s.color} ${s.start}% ${s.end}%`).join(', ');

  return (
    <div className={styles.card} id="shareholding-pie-chart">
      <p className={styles.title}>Shareholding Pattern</p>

      <div className={styles.chartWrap}>
        <div
          className={styles.donut}
          style={{ background: `conic-gradient(${conicParts})` }}
          role="img"
          aria-label={`Shareholding: ${segments.map((s) => `${s.label} ${s.percentage}%`).join(', ')}`}
        >
          <div className={styles.donutHole}>
            <p className={styles.holePct}>100%</p>
            <p className={styles.holeLabel}>Equity</p>
          </div>
        </div>
      </div>

      <div className={styles.legend}>
        {segments.map((s) => (
          <div key={s.label} className={styles.legendItem} id={`pie-legend-${s.label.replace(/\s+/g, '-').toLowerCase()}`}>
            <span className={styles.legendDot} style={{ background: s.color }} />
            <span className={styles.legendLabel}>{s.label}</span>
            <span className={styles.legendPct}>{s.percentage}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}
