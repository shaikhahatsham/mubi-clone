import { Bookmark, Compass, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { MovieCard } from '@/components/movie/MovieCard';
import { useWatchlist } from '@/context/WatchlistContext';
import { getMoviesByIds } from '@/services/movieService';
import type { Movie } from '@/types/movie';

interface WatchlistPageProps {
  onPlayTrailer: (movie: Movie) => void;
}

export function WatchlistPage({ onPlayTrailer }: WatchlistPageProps) {
  const { watchlistIds, removeFromWatchlist, clearWatchlist } = useWatchlist();
  const savedMovies = getMoviesByIds(watchlistIds);

  return (
    <div className="mx-auto max-w-7xl px-6 pt-28 pb-16 sm:px-10">
      <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-8 sm:flex-row sm:items-end">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-editorial text-cinema-gold">
            Personal Archive · Saved Locally
          </p>
          <h1 className="mt-2 font-serif text-4xl font-semibold text-cinema-ivory sm:text-5xl">
            My Watchlist
          </h1>
          <p className="mt-2 text-sm text-cinema-muted">
            {savedMovies.length === 0
              ? 'Your personal screening queue is currently empty.'
              : `${savedMovies.length} ${savedMovies.length === 1 ? 'film' : 'films'} queued for your next screening.`}
          </p>
        </div>

        {savedMovies.length > 0 && (
          <button
            type="button"
            onClick={clearWatchlist}
            className="inline-flex items-center gap-2 self-start rounded-full border border-white/15 px-4 py-2 text-xs font-medium uppercase tracking-widest text-cinema-muted transition hover:border-cinema-crimson/60 hover:text-cinema-crimson"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Clear All
          </button>
        )}
      </div>

      {savedMovies.length === 0 ? (
        <div className="mt-12 flex flex-col items-center justify-center rounded-2xl border border-white/10 bg-cinema-surface/50 px-6 py-20 text-center">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full border border-cinema-gold/30 bg-cinema-gold/10 text-cinema-gold">
            <Bookmark className="h-6 w-6" />
          </div>
          <h2 className="font-serif text-2xl font-semibold text-cinema-ivory">
            Curate your private screening room
          </h2>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-cinema-muted">
            Save films as you browse the catalogue. Your watchlist persists automatically in your browser’s LocalStorage.
          </p>
          <Link
            to="/discover"
            className="mt-7 inline-flex items-center gap-2 rounded-full bg-cinema-ivory px-6 py-3 text-xs font-semibold uppercase tracking-widest text-cinema-black transition hover:bg-cinema-gold"
          >
            <Compass className="h-4 w-4" />
            Explore Catalogue
          </Link>
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 lg:grid-cols-4">
          {savedMovies.map((movie) => (
            <div key={movie.id} className="flex flex-col">
              <MovieCard movie={movie} onPlayTrailer={onPlayTrailer} />
              <button
                type="button"
                onClick={() => removeFromWatchlist(movie.id)}
                className="mt-3 inline-flex items-center justify-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 text-[11px] uppercase tracking-wider text-cinema-muted transition hover:border-cinema-crimson/50 hover:text-cinema-crimson"
              >
                <Trash2 className="h-3 w-3" />
                Remove
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
