// hooks/profile.ts
// Profile-related hooks (watchlist, preferences, etc.)
//
// Production implementation for the watchlist used by
// components/Profile/WatchlistTab.tsx and related views.

'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import type { WatchlistDestination } from '@/types/holiday';

type WatchlistError = string | null;

interface UseWatchlistResult {
  destinations: WatchlistDestination[];
  loading: boolean;
  error: WatchlistError;
  reorderingInProgress: boolean;
  refreshWatchlist: () => void;
  addDestination: (destination: WatchlistDestination) => void;
  removeDestination: (destinationId: string) => void;
  moveDestination: (fromIndex: number, toIndex: number) => void;
}

const WATCHLIST_STORAGE_KEY = 'holidaygo-watchlist-v1';

const safeParse = (raw: string | null): WatchlistDestination[] => {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed as WatchlistDestination[];
  } catch {
    return [];
  }
};

const safeStringify = (value: unknown): string | null => {
  try {
    return JSON.stringify(value);
  } catch {
    return null;
  }
};

const isBrowser = (): boolean =>
  typeof window !== 'undefined' &&
  typeof window.localStorage !== 'undefined';

export const useWatchlist = (): UseWatchlistResult => {
  const [destinations, setDestinations] = useState<
    WatchlistDestination[]
  >([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<WatchlistError>(null);
  const [reorderingInProgress, setReorderingInProgress] =
    useState<boolean>(false);

  const loadFromStorage = useCallback(() => {
    if (!isBrowser()) {
      setLoading(false);
      setDestinations([]);
      setError(null);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const raw = window.localStorage.getItem(WATCHLIST_STORAGE_KEY);
      const parsed = safeParse(raw);
      setDestinations(parsed);
    } catch {
      setDestinations([]);
      setError('Unable to read your watchlist from this device.');
    } finally {
      setLoading(false);
    }
  }, []);

  const persist = useCallback((next: WatchlistDestination[]) => {
    if (!isBrowser()) return;
    const payload = safeStringify(next);
    if (!payload) return;
    try {
      window.localStorage.setItem(WATCHLIST_STORAGE_KEY, payload);
    } catch {
      // Local storage failures are non-fatal; we keep UI state in memory.
    }
  }, []);

  const refreshWatchlist = useCallback(() => {
    loadFromStorage();
  }, [loadFromStorage]);

  const addDestination = useCallback(
    (destination: WatchlistDestination) => {
      setDestinations((prev) => {
        const exists = prev.some((d: any) => {
          const prevId =
            (d as any).id ?? (d as any).destinationId ?? null;
          const nextId =
            (destination as any).id ??
            (destination as any).destinationId ??
            null;
          return (
            typeof prevId === 'string' &&
            typeof nextId === 'string' &&
            prevId === nextId
          );
        });

        if (exists) {
          return prev;
        }

        const next = [...prev, destination];
        persist(next);
        return next;
      });
    },
    [persist],
  );

  const removeDestination = useCallback(
    (destinationId: string) => {
      setDestinations((prev) => {
        const next = prev.filter((d: any) => {
          const id =
            (d as any).id ?? (d as any).destinationId ?? null;
          return id !== destinationId;
        });
        persist(next);
        return next;
      });
    },
    [persist],
  );

  const moveDestination = useCallback(
    (fromIndex: number, toIndex: number) => {
      setReorderingInProgress(true);
      setDestinations((prev) => {
        const list = [...prev];
        if (
          fromIndex < 0 ||
          fromIndex >= list.length ||
          toIndex < 0 ||
          toIndex >= list.length
        ) {
          return list;
        }

        const [item] = list.splice(fromIndex, 1);
        list.splice(toIndex, 0, item);
        persist(list);
        return list;
      });
      // Keep it simple; we don’t bother with timers here.
      setReorderingInProgress(false);
    },
    [persist],
  );

  useEffect(() => {
    loadFromStorage();
  }, [loadFromStorage]);

  // For free: derived map keyed by ID if needed later
  useMemo(() => {
    // no-op placeholder for potential memoised maps
    return null;
  }, [destinations]);

  return {
    destinations,
    loading,
    error,
    reorderingInProgress,
    refreshWatchlist,
    addDestination,
    removeDestination,
    moveDestination,
  };
};

export default useWatchlist;
