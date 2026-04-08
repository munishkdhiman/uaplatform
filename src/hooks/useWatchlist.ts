'use client';
import { useState, useEffect, useCallback } from 'react';

const STORAGE_KEY = 'ua_watchlist';

export interface WatchlistItem {
  cin: string;
  name: string;
  classification: string | null;
  paidUpCapital: string;
  activeCompliance: string | null;
  addedAt: string; // ISO timestamp
}

function readWatchlist(): WatchlistItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function writeWatchlist(items: WatchlistItem[]) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

/**
 * Custom hook for managing the watchlist.
 * Uses localStorage for persistence; re-renders on changes.
 * Dispatches a custom event so other components (e.g. Navbar badge)
 * can react to watchlist changes across the app.
 */
export function useWatchlist() {
  const [items, setItems] = useState<WatchlistItem[]>([]);

  // Load from localStorage on mount
  useEffect(() => {
    setItems(readWatchlist());
    // Listen for cross-component updates
    function handleUpdate() {
      setItems(readWatchlist());
    }
    window.addEventListener('watchlist-updated', handleUpdate);
    return () => window.removeEventListener('watchlist-updated', handleUpdate);
  }, []);

  const isInWatchlist = useCallback(
    (cin: string) => items.some((item) => item.cin === cin),
    [items]
  );

  const addToWatchlist = useCallback(
    (item: Omit<WatchlistItem, 'addedAt'>) => {
      const updated = readWatchlist();
      if (updated.some((w) => w.cin === item.cin)) return; // already present
      const newItem: WatchlistItem = { ...item, addedAt: new Date().toISOString() };
      updated.unshift(newItem); // newest first
      writeWatchlist(updated);
      setItems([...updated]);
      window.dispatchEvent(new Event('watchlist-updated'));
    },
    []
  );

  const removeFromWatchlist = useCallback(
    (cin: string) => {
      const updated = readWatchlist().filter((w) => w.cin !== cin);
      writeWatchlist(updated);
      setItems([...updated]);
      window.dispatchEvent(new Event('watchlist-updated'));
    },
    []
  );

  const toggleWatchlist = useCallback(
    (item: Omit<WatchlistItem, 'addedAt'>) => {
      if (readWatchlist().some((w) => w.cin === item.cin)) {
        removeFromWatchlist(item.cin);
      } else {
        addToWatchlist(item);
      }
    },
    [addToWatchlist, removeFromWatchlist]
  );

  return { items, isInWatchlist, addToWatchlist, removeFromWatchlist, toggleWatchlist };
}
