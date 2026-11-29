import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { getMoviesByIds } from '@/services/movieService';
import type { Movie } from '@/types/movie';

const WATCHLIST_STORAGE_KEY = 'kino_watchlist_v2';
const LEGACY_WATCHLIST_KEY = 'kino_watchlist_ids_v1';

interface WatchlistContextValue {
  watchlistMovies: Movie[];
  watchlistIds: number[];
  isInWatchlist: (movieId: number) => boolean;
  addToWatchlist: (movie: Movie) => void;
  removeFromWatchlist: (movieId: number) => void;
  toggleWatchlist: (movie: Movie) => boolean;
  clearWatchlist: () => void;
}

const WatchlistContext = createContext<WatchlistContextValue | undefined>(undefined);

function isMovieObject(value: unknown): value is Movie {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Partial<Movie>;
  return typeof candidate.id === 'number' && typeof candidate.title === 'string';
}

function readStoredWatchlist(): Movie[] {
  try {
    const rawV2 = window.localStorage.getItem(WATCHLIST_STORAGE_KEY);
    if (rawV2) {
      const parsed: unknown = JSON.parse(rawV2);
      if (Array.isArray(parsed)) {
        return parsed.filter(isMovieObject);
      }
    }

    // Migrate v1 numeric IDs if present
    const rawV1 = window.localStorage.getItem(LEGACY_WATCHLIST_KEY);
    if (rawV1) {
      const parsed: unknown = JSON.parse(rawV1);
      if (Array.isArray(parsed)) {
        const ids = parsed.filter((id): id is number => typeof id === 'number');
        return getMoviesByIds(ids);
      }
    }
    return [];
  } catch {
    return [];
  }
}

export function WatchlistProvider({ children }: { children: ReactNode }) {
  const [watchlistMovies, setWatchlistMovies] = useState<Movie[]>(() => readStoredWatchlist());

  useEffect(() => {
    try {
      window.localStorage.setItem(WATCHLIST_STORAGE_KEY, JSON.stringify(watchlistMovies));
    } catch {
      // Ignore storage quota or private browsing errors gracefully
    }
  }, [watchlistMovies]);

  const value = useMemo<WatchlistContextValue>(() => {
    const watchlistIds = watchlistMovies.map((m) => m.id);
    const isInWatchlist = (movieId: number) => watchlistIds.includes(movieId);

    const addToWatchlist = (movie: Movie) => {
      setWatchlistMovies((prev) =>
        prev.some((m) => m.id === movie.id) ? prev : [movie, ...prev]
      );
    };

    const removeFromWatchlist = (movieId: number) => {
      setWatchlistMovies((prev) => prev.filter((m) => m.id !== movieId));
    };

    const toggleWatchlist = (movie: Movie) => {
      const exists = watchlistIds.includes(movie.id);
      if (exists) {
        removeFromWatchlist(movie.id);
        return false;
      }
      addToWatchlist(movie);
      return true;
    };

    const clearWatchlist = () => {
      setWatchlistMovies([]);
    };

    return {
      watchlistMovies,
      watchlistIds,
      isInWatchlist,
      addToWatchlist,
      removeFromWatchlist,
      toggleWatchlist,
      clearWatchlist,
    };
  }, [watchlistMovies]);

  return <WatchlistContext.Provider value={value}>{children}</WatchlistContext.Provider>;
}

export function useWatchlist(): WatchlistContextValue {
  const ctx = useContext(WatchlistContext);
  if (!ctx) {
    throw new Error('useWatchlist must be used within a WatchlistProvider');
  }
  return ctx;
}
