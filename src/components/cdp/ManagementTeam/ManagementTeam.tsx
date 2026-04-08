import styles from './ManagementTeam.module.css';
import type { DirectorCard } from '@/lib/probeMapper';
import type { UserTier } from '@/lib/auth-types';

interface ManagementTeamProps {
  active: DirectorCard[];
  past: DirectorCard[];
  userTier: UserTier;
}

export function ManagementTeam({ active, past, userTier }: ManagementTeamProps) {
  // Guests see only 3 directors
  const visibleActive = userTier === 'guest' ? active.slice(0, 3) : active;
  const hiddenCount = userTier === 'guest' ? Math.max(0, active.length - 3) : 0;
  
  return (
    <div className={styles.management} id="management-team">
      <h3>Management Team</h3>
      <div className={styles.managementList}>
        {visibleActive.map((d, i) => (
          <DirectorCardComponent key={d.din ?? i} director={d} />
        ))}
        
        {hiddenCount > 0 && (
          <div className={styles.hiddenCard}>
             <p className={styles.hiddenCount}>+{hiddenCount}</p>
             <p className={styles.hiddenLabel}>more directors</p>
             <a href="/login" className={styles.hiddenCta}>Login to view full board</a>
          </div>
        )}
      </div>

      {past.length > 0 && (
        <details className={styles.pastSection}>
          <summary className={styles.pastToggle}>
            Show {past.length} past director{past.length !== 1 ? 's' : ''}
          </summary>
          <div className={styles.managementList} style={{ marginTop: '16px' }}>
            {past.map((d, i) => (
              <DirectorCardComponent key={d.din ?? i} director={d} past />
            ))}
          </div>
        </details>
      )}
    </div>
  );
}

function DirectorCardComponent({ director: d, past }: { director: DirectorCard; past?: boolean }) {
  return (
    <div className={styles.managementCard} style={past ? { opacity: 0.55 } : {}}>
      <div className={styles.mgmtAvatar}>{d.initials}</div>
      <div className={styles.mgmtInfo}>
        <p className={styles.mgmtName}>{d.name.toUpperCase()}</p>
        <div className={styles.mgmtMeta}>
          <span className={styles.designation}>{d.designation ?? 'Director'}</span>
          {d.din && <span className={styles.din}>DIN: {d.din}</span>}
          <span className={styles.tenure}>
            {past && d.dateOfCessation ? `Ceased ${d.dateOfCessation}` : `Since ${d.dateOfAppointment}`}
          </span>
        </div>
      </div>
    </div>
  );
}
