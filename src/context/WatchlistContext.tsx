import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

const WATCHLIST_STORAGE_KEY = 'kino_watchlist_ids_v1';

interface WatchlistContextValue {
  watchlistIds: number[];
  isInWatchlist: (movieId: number) => boolean;
  addToWatchlist: (movieId: number) => void;
  removeFromWatchlist: (movieId: number) => void;
  toggleWatchlist: (movieId: number) => boolean;
  clearWatchlist: () => void;
}

const WatchlistContext = createContext<WatchlistContextValue | undefined>(undefined);

function readStoredWatchlist(): number[] {
  try {
    const raw = window.localStorage.getItem(WATCHLIST_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((id): id is number => typeof id === 'number' && Number.isFinite(id));
  } catch {
    return [];
  }
}

export function WatchlistProvider({ children }: { children: ReactNode }) {
  const [watchlistIds, setWatchlistIds] = useState<number[]>(() => readStoredWatchlist());

  useEffect(() => {
    try {
      window.localStorage.setItem(WATCHLIST_STORAGE_KEY, JSON.stringify(watchlistIds));
    } catch {
      // Ignore storage quota or private browsing errors gracefully
    }
  }, [watchlistIds]);

  const value = useMemo<WatchlistContextValue>(() => {
    const isInWatchlist = (movieId: number) => watchlistIds.includes(movieId);

    const addToWatchlist = (movieId: number) => {
      setWatchlistIds((prev) => (prev.includes(movieId) ? prev : [movieId, ...prev]));
    };

    const removeFromWatchlist = (movieId: number) => {
      setWatchlistIds((prev) => prev.filter((id) => id !== movieId));
    };

    const toggleWatchlist = (movieId: number) => {
      const exists = watchlistIds.includes(movieId);
      if (exists) {
        removeFromWatchlist(movieId);
        return false;
      }
      addToWatchlist(movieId);
      return true;
    };

    const clearWatchlist = () => {
      setWatchlistIds([]);
    };

    return {
      watchlistIds,
      isInWatchlist,
      addToWatchlist,
      removeFromWatchlist,
      toggleWatchlist,
      clearWatchlist,
    };
  }, [watchlistIds]);

  return <WatchlistContext.Provider value={value}>{children}</WatchlistContext.Provider>;
}

export function useWatchlist(): WatchlistContextValue {
  const ctx = useContext(WatchlistContext);
  if (!ctx) {
    throw new Error('useWatchlist must be used within a WatchlistProvider');
  }
  return ctx;
}
