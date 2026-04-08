'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import styles from './PremiumGate.module.css';
import { UpsellModal } from '../UpsellModal/UpsellModal';
import type { UserTier } from '@/lib/auth-types';
import { tierMeets } from '@/lib/accessControl';

interface PremiumGateProps {
  children: React.ReactNode;
  requiredTier: Exclude<UserTier, 'guest'>;
  userTier: UserTier;
  label?: string;       // What feature is being gated e.g. "5-Year Financials"
  compact?: boolean;    // Smaller overlay variant for inline content
  id?: string;
}

export function PremiumGate({
  children,
  requiredTier,
  userTier,
  label,
  compact = false,
  id,
}: PremiumGateProps) {
  const [showModal, setShowModal] = useState(false);
  const router = useRouter();

  // If user meets requirement — render content as-is
  if (tierMeets(userTier, requiredTier)) {
    return <>{children}</>;
  }

  const isGuest = userTier === 'guest';
  const ctaText = isGuest ? 'Login to View' : 'Upgrade to Premium';

  function handleCTA() {
    if (isGuest) {
      router.push('/login');
    } else {
      setShowModal(true);
    }
  }

  return (
    <>
      <div className={`${styles.gateWrapper} ${compact ? styles.compact : ''}`} id={id}>
        {/* Blurred content underneath */}
        <div className={styles.blurredContent} aria-hidden="true">
          {children}
        </div>

        {/* Overlay */}
        <div className={styles.overlay}>
          <div className={styles.lockBadge}>
            <span className={styles.lockIcon}>{isGuest ? '🔒' : '⭐'}</span>
            {label && <p className={styles.gateLabel}>{label}</p>}
            <p className={styles.gateSubtext}>
              {isGuest
                ? 'Sign in to access this data'
                : 'Available on Premium plan'}
            </p>
            <button
              className={`${styles.ctaBtn} ${isGuest ? styles.loginBtn : styles.upgradeBtn}`}
              onClick={handleCTA}
              id={`gate-cta-${id ?? 'default'}`}
            >
              {ctaText}
            </button>
          </div>
        </div>
      </div>

      {showModal && (
        <UpsellModal
          featureLabel={label}
          onClose={() => setShowModal(false)}
        />
      )}
    </>
  );
}
