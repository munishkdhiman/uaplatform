import styles from './MajorShareholdersTable.module.css';
import { Badge } from '@/components/ui/Badge/Badge';
import type { MajorHolder } from '@/lib/probeMapper';

interface MajorShareholdersTableProps {
  holders: MajorHolder[];
}

export function MajorShareholdersTable({ holders }: MajorShareholdersTableProps) {
  if (holders.length === 0) return null;

  return (
    <div className={styles.card} id="major-shareholders-table">
      <h3 className={styles.title}>Major Shareholders (&gt;5%)</h3>
      <div className={styles.holderList}>
        {holders.map((h, i) => (
          <div key={i} className={styles.holderRow} id={`holder-${i}`}>
            <div className={styles.holderMeta}>
              <div className={styles.holderIcon}>
                {h.type === 'Company' ? '🏢' : h.type === 'Individual' ? '👤' : '🔗'}
              </div>
              <div className={styles.holderInfo}>
                <p className={styles.holderName}>{h.name}</p>
                <div className={styles.holderTags}>
                  <Badge variant="muted" size="sm">{h.type}</Badge>
                  {h.isDirector && <Badge variant="accent" size="sm">Director</Badge>}
                </div>
              </div>
            </div>
            <div className={styles.holderStats}>
              <div className={styles.stat}>
                <p className="section-label">Shares</p>
                <p className={styles.statVal}>{h.shares != null ? h.shares.toLocaleString('en-IN') : '—'}</p>
              </div>
              <div className={styles.stat}>
                <p className="section-label">% Holding</p>
                <p className={`${styles.statVal} ${styles.pct}`}>{h.percentage}%</p>
              </div>
              <div className={styles.pctBar}>
                <div className={styles.pctFill} style={{ width: `${h.percentage}%` }} />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
