'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import styles from './IdentityBar.module.css';
import type { UserTier } from '@/lib/auth-types';

interface ExpressInterestBtnProps {
  userTier: UserTier;
  cin: string;
  legalName: string;
}

export function ExpressInterestBtn({ userTier, cin, legalName }: ExpressInterestBtnProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleClick = async () => {
    // 1. Guard for anonymous users
    if (userTier === 'guest') {
      router.push('/login');
      return;
    }

    // 2. Trigger active submission cycle
    setLoading(true);

    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cin, legalName, source: 'Unlisted Assets Portal' }),
      });

      const data = await res.json();

      if (res.ok) {
        alert('Your interest has been tracked! Our team will reach out shortly.');
      } else {
        alert(data.error || 'Failed to submit interest. Please try again.');
      }
    } catch (err) {
      console.error(err);
      alert('Network error occurred.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <button 
      className={styles.expressBtn} 
      id="btn-express-interest" 
      onClick={handleClick} 
      disabled={loading}
    >
      {loading ? 'Processing...' : '⚡ Express Interest'}
    </button>
  );
}
