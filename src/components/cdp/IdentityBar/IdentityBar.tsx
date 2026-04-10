import styles from './IdentityBar.module.css';
import { Badge } from '@/components/ui/Badge/Badge';
import { PremiumGate } from '@/components/ui/PremiumGate/PremiumGate';
import { WatchlistButton } from './WatchlistButton';
import { ExpressInterestBtn } from './ExpressInterestBtn';
import type { IdentityBarData } from '@/lib/probeMapper';
import type { UserTier } from '@/lib/auth-types';
import type { IndicativePrice } from '@/lib/probeTypes';

interface IdentityBarProps {
  data: IdentityBarData;
  userTier: UserTier;
  indicativePrice?: IndicativePrice;
}

function getInitials(name: string): string {
  return name.split(' ').slice(0, 2).map((w) => w[0]).join('').toUpperCase();
}

function getComplianceVariant(compliance: string | null): 'success' | 'warning' | 'danger' | 'muted' {
  if (!compliance) return 'muted';
  const lower = compliance.toLowerCase();
  if (lower.includes('active')) return 'success';
  if (lower.includes('inactive')) return 'danger';
  return 'warning';
}

export function IdentityBar({ data, userTier, indicativePrice }: IdentityBarProps) {
  const initials = getInitials(data.legalName);
  const complianceVariant = getComplianceVariant(data.activeCompliance);

  // Generate a pseudo UA Score from the data
  let uaScore = 45;
  if (data.activeCompliance?.toLowerCase().includes('active')) uaScore += 15;
  if (data.sumOfCharges === 0) uaScore += 10;
  if (data.hasWebsite) uaScore += 5;
  if (data.lei) uaScore += 5;
  if (data.email) uaScore += 5;
  const scoreColor = uaScore >= 70 ? '#22c55e' : uaScore >= 50 ? '#f59e0b' : '#ef4444';

  return (
    <section className={styles.identityBar} id="identity-bar" aria-label="Company Identity">
      {/* Top Row: Name + Price + Actions */}
      <div className={styles.topRow}>
        <div className={styles.nameSection}>
          <div className={styles.logoCircle} aria-hidden="true">{initials}</div>
          <div className={styles.nameBlock}>
            <h1 className={styles.companyName}>{data.legalName}</h1>
            <div className={styles.tagRow}>
              {data.classification && (
                <Badge variant="muted" id="badge-classification">{data.classification}</Badge>
              )}
              {data.status && (
                <Badge variant="info" id="badge-status">{data.status}</Badge>
              )}
              {data.activeCompliance && (
                <Badge variant={complianceVariant} dot id="badge-compliance">
                  {data.activeCompliance}
                </Badge>
              )}
              <span className={styles.cinTag}>
                CIN: <span className="font-mono">{data.cin}</span>
              </span>
            </div>
          </div>
        </div>

        {/* Indicative Price */}
        <div className={styles.pricePanel}>
          <span className={styles.priceLabel}>INDICATIVE PRICE</span>
          <span className={styles.priceValue}>
            {indicativePrice?.price != null
              ? `₹${indicativePrice.price.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`
              : '₹ —'}
          </span>
          <span className={styles.priceNote}>
            {indicativePrice?.price != null && indicativePrice.fetchedAt
              ? `Last updated ${new Date(indicativePrice.fetchedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}`
              : `Last allotment: ${data.lastAgmDate}`}
          </span>
        </div>

        {/* Action buttons */}
        <div className={styles.actionButtons}>
          <WatchlistButton
            cin={data.cin}
            name={data.legalName}
            classification={data.classification}
            paidUpCapital={data.paidUpCapital}
            activeCompliance={data.activeCompliance}
          />
          <a href={`/chat?cin=${data.cin}`} className={styles.actionBtn} id="btn-ask-ai" style={{ textDecoration: 'none' }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
            Ask AI
          </a>
          <button className={styles.actionBtn} id="btn-alert">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" /><path d="M13.73 21a2 2 0 0 1-3.46 0" /></svg>
            Alert
          </button>
          <button className={styles.actionBtn} id="btn-report">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" /></svg>
            Report
          </button>
          <ExpressInterestBtn 
             userTier={userTier} 
             cin={data.cin} 
             legalName={data.legalName} 
          />
        </div>
      </div>

      {/* UA Score bar */}
      <div className={styles.scoreBar}>
        <div className={styles.scoreLabel}>
          <span className={styles.scoreName}>UA Score</span>
          <span className={styles.scoreValue} style={{ color: scoreColor }}>{uaScore}/100</span>
        </div>
        <div className={styles.scoreTrack}>
          <div
            className={styles.scoreFill}
            style={{ width: `${uaScore}%`, background: scoreColor }}
          />
        </div>
      </div>

      {/* KPI Strip */}
      <div className={styles.kpiStrip}>
        <KPI label="CIN" value={
          <PremiumGate requiredTier="free" userTier={userTier} label="CIN" compact id="gate-cin">
            <span className="font-mono" style={{ fontSize: '0.75rem' }}>{data.cin}</span>
          </PremiumGate>
        } />
        <KPI label="Incorp. Date" value={data.incorporationDate} />
        <KPI label="Paid-up Capital" value={data.paidUpCapital} />
        <KPI label="Open Charges" value={
          data.sumOfCharges === 0
            ? <span className="text-success">✓ None</span>
            : <span className="text-danger">₹{(data.sumOfCharges / 1e7).toFixed(2)} Cr</span>
        } />
        <KPI label="Last AGM" value={data.lastAgmDate} />
        <KPI label="PAN" value={
          <PremiumGate requiredTier="free" userTier={userTier} label="PAN" compact id="gate-pan">
            <span className="font-mono">{data.pan}</span>
          </PremiumGate>
        } />
      </div>
    </section>
  );
}

function KPI({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className={styles.kpiItem}>
      <span className={styles.kpiLabel}>{label}</span>
      <span className={styles.kpiValue}>{value ?? '—'}</span>
    </div>
  );
}
