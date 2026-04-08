'use client';
import { useWatchlist } from '@/hooks/useWatchlist';
import styles from './IdentityBar.module.css';

interface WatchlistButtonProps {
  cin: string;
  name: string;
  classification: string | null;
  paidUpCapital: string;
  activeCompliance: string | null;
}

export function WatchlistButton({ cin, name, classification, paidUpCapital, activeCompliance }: WatchlistButtonProps) {
  const { isInWatchlist, toggleWatchlist } = useWatchlist();
  const inList = isInWatchlist(cin);

  return (
    <button
      className={`${styles.actionBtn} ${inList ? styles.actionBtnActive : ''}`}
      id="btn-watchlist"
      onClick={() => toggleWatchlist({ cin, name, classification, paidUpCapital, activeCompliance })}
      title={inList ? 'Remove from watchlist' : 'Add to watchlist'}
    >
      <svg width="16" height="16" viewBox="0 0 24 24" fill={inList ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2">
        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
      </svg>
      {inList ? 'Watchlisted ✓' : 'Watchlist'}
    </button>
  );
}
