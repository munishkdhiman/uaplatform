'use client';

import styles from './BusinessSummary.module.css';
import { ManagementTeam } from '@/components/cdp/ManagementTeam/ManagementTeam';
import type { UserTier } from '@/lib/auth-types';
import type { ProbeData } from '@/lib/probeTypes';
import type { Highlight, DirectorCard } from '@/lib/probeMapper';
import { formatDate } from '@/lib/probeMapper';

interface BusinessSummaryProps {
  data: ProbeData;
  highlights: Highlight[];
  active: DirectorCard[];
  past: DirectorCard[];
  userTier: UserTier;
}

export function BusinessSummary({ data, highlights, active, past, userTier }: BusinessSummaryProps) {
  const c = data.company;
  const description = data.description?.desc_thousand_char ?? '';
  const displayDescription =
    userTier === 'guest' && description.length > 200
      ? description.slice(0, 200) + '…'
      : description;

  const addr = c.registered_address;
  const locationStr = [addr.city, addr.state].filter(Boolean).join(', ');

  const industryStr = data.industry_segments?.[0]?.industry ?? c.classification ?? 'Unclassified';

  // Calculate generic age from inc date
  let ageStr = 'Unknown';
  if (c.incorporation_date) {
    const incDate = new Date(c.incorporation_date);
    const diff = new Date().getFullYear() - incDate.getFullYear();
    ageStr = `${diff}+ years`;
  }

  // Derive unified key points (Static map based on design HTML for now, real app uses AI)
  const isLoss = data.key_indicators.profit?.toLowerCase().includes('loss');

  return (
    <section id="overview" className={styles.card}>
      <h2 className={styles.sectionTitle}>Company Summary</h2>
      
      {/* Description */}
      {displayDescription ? (
        <p className={styles.description}>{displayDescription}</p>
      ) : (
        <p className={styles.description} style={{ fontStyle: 'italic', color: 'var(--color-text-secondary)' }}>
          No business description available.
        </p>
      )}

      {/* Tags */}
      <div className={styles.industryTags}>
        {data.industry_segments?.map((seg, i) => (
          <span key={i} className={`${styles.tag} ${styles.classification}`}>{seg.industry}</span>
        ))}
        {data.industry_segments?.[0]?.segments?.map((s, i) => (
          <span key={`s-${i}`} className={`${styles.tag} ${styles.segment}`}>{s}</span>
        ))}
      </div>

      {/* Grid Details */}
      <div className={styles.companyDetails}>
        <div className={styles.detailsGrid}>
          <div className={styles.detailItem}>
            <span className={styles.detailLabel}>Incorporation</span>
            <span className={styles.detailValue}>{formatDate(c.incorporation_date)}</span>
          </div>
          <div className={styles.detailItem}>
            <span className={styles.detailLabel}>Age</span>
            <span className={styles.detailValue}>{ageStr}</span>
          </div>
          <div className={styles.detailItem}>
            <span className={styles.detailLabel}>PAN</span>
            <span className={styles.detailValue}>{c.pan ?? '—'}</span>
          </div>
          <div className={styles.detailItem}>
            <span className={styles.detailLabel}>Status</span>
            <span className={styles.badgeActive}>{c.status ?? 'Active'}</span>
          </div>
          <div className={styles.detailItem}>
            <span className={styles.detailLabel}>Location</span>
            <span className={styles.detailValue}>{locationStr}</span>
          </div>
          <div className={styles.detailItem}>
            <span className={styles.detailLabel}>Industry</span>
            <span className={styles.detailValue}>{industryStr}</span>
          </div>
        </div>
      </div>

      {/* Audio Brief */}
      <div className={styles.audioSummary}>
        <h3><span>🎙️</span> Company Audio Brief</h3>
        <div className={styles.audioPlayer}>
          <button className={styles.playButton}>▶</button>
          <div className={styles.audioInfo}>
            <div className={styles.audioTitle}>1-Minute Company Overview</div>
            <div className={styles.audioDuration}>Listen to key insights • 1:00 min</div>
          </div>
          <div className={styles.audioWaveform}>
            {[20, 35, 25, 40, 30, 38, 22, 35, 28, 32].map((h, i) => (
              <div key={i} className={styles.waveBar} style={{ height: `${h}px` }} />
            ))}
          </div>
        </div>
      </div>

      {/* Quick Investor Summary (Mapped structurally) */}
      <div className={styles.investorSummary}>
        <h3><span>💡</span> Quick Investor Summary</h3>
        <div className={styles.keyPoints}>
          <div className={styles.keyPoint}>
            <div className={`${styles.keyPointIcon} ${styles.neutral}`}>🏢</div>
            <div>
              <div className={styles.keyPointTitle}>What They Do</div>
              <div className={styles.keyPointDesc}>
                {displayDescription.slice(0, 150)}...
              </div>
            </div>
          </div>
          
          <div className={styles.keyPoint}>
            <div className={`${styles.keyPointIcon} ${isLoss ? styles.bad : styles.good}`}>📈</div>
            <div>
              <div className={styles.keyPointTitle}>Financial Health</div>
              <div className={styles.keyPointDesc}>
                 {data.key_indicators.revenue ? `Reporting ${data.key_indicators.revenue} in revenue.` : 'Revenue data not fully loaded.'} {data.key_indicators.profit ? `Currently operating at a ${data.key_indicators.profit.toLowerCase()}.` : ''}
              </div>
            </div>
          </div>

          <div className={styles.keyPoint}>
            <div className={`${styles.keyPointIcon} ${styles.good}`}>🛡️</div>
            <div>
              <div className={styles.keyPointTitle}>Positive Aspects</div>
              <div className={styles.keyPointDesc}>
                {data.key_indicators.bureau_defaults === false ? 'No credit bureau defaults. ' : ''}
                {data.key_indicators.pending_cases_filed_against_this_corporate === false ? 'No pending legal disputes. ' : ''}
                Maintains active compliance with regulators.
              </div>
            </div>
          </div>

          <div className={styles.keyPoint}>
            <div className={`${styles.keyPointIcon} ${styles.bad}`}>⚠️</div>
            <div>
              <div className={styles.keyPointTitle}>Key Risk</div>
              <div className={styles.keyPointDesc}>
                {data.key_indicators.epf_payment_delay ? `Payment delays in EPF (${data.key_indicators.epf_payment_delay}). ` : ''}
                {data.company.sum_of_charges > 0 ? `Significant registered debt charges open.` : 'Market competition.'}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Key Highlights */}
      <div className={styles.highlights}>
        <h3>Key Highlights</h3>
        {highlights.length === 0 ? (
          <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.9rem' }}>No automated highlights available.</p>
        ) : (
          <div className={styles.highlightsGrid}>
            {highlights.map((h, i) => (
               <div key={i} className={`${styles.highlightBox} ${h.type === 'pro' ? styles.positive : h.type === 'con' ? styles.negative : styles.warning}`}>
                 <span>{h.type === 'pro' ? '✓' : h.type === 'con' ? '⚠' : 'ℹ'}</span>
                 <span>{h.text}</span>
               </div>
            ))}
          </div>
        )}
      </div>

      {/* Management Team embedded inside the Overview Card */}
      <div style={{ marginTop: 'var(--space-8)' }}>
        <ManagementTeam active={active} past={past} userTier={userTier} />
      </div>

    </section>
  );
}
