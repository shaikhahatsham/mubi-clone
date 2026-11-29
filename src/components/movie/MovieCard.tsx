import { Bookmark, Check, Play, ThumbsDown, ThumbsUp } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { usePersonalization } from '@/context/PersonalizationContext';
import { useWatchlist } from '@/context/WatchlistContext';
import type { Movie } from '@/types/movie';
import { createPosterDataUrl } from '@/utils/cinemaArt';

interface MovieCardProps {
  movie: Movie;
  reasonBadge?: string;
  onPlayTrailer?: (movie: Movie) => void;
}

export function MovieCard({ movie, reasonBadge, onPlayTrailer }: MovieCardProps) {
  const { isInWatchlist, toggleWatchlist } = useWatchlist();
  const { getFeedback, setFeedback, getPlaybackProgress } = usePersonalization();
  const [imgFailed, setImgFailed] = useState(false);

  const saved = isInWatchlist(movie.id);
  const feedback = getFeedback(movie.id);
  const progress = getPlaybackProgress(movie.id);

  const posterSrc = imgFailed
    ? createPosterDataUrl({
        title: movie.title,
        subtitle: movie.director,
        palette: ['#141418', '#09090b', '#c9a96e'],
        motif: 'aperture',
        year: movie.releaseYear,
      })
    : movie.posterUrl;

  return (
    <article className="group relative flex flex-col">
      <div className="relative aspect-[2/3] w-full overflow-hidden rounded-sm border border-white/[0.07] bg-cinema-surface shadow-poster transition-all duration-500 group-hover:border-cinema-gold/40">
        <Link to={`/movie/${movie.id}`} className="block h-full w-full">
          <img
            src={posterSrc}
            alt={`${movie.title} poster`}
            loading="lazy"
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
        </Link>

        {/* Quiet minimal controls revealed on hover */}
        <div className="pointer-events-none absolute inset-x-3 bottom-3 flex items-center justify-between gap-2 opacity-0 transition-all duration-300 group-hover:opacity-100">
          <div className="pointer-events-auto flex items-center gap-1.5">
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                toggleWatchlist(movie);
              }}
              aria-label={
                saved ? `Remove ${movie.title} from watchlist` : `Add ${movie.title} to watchlist`
              }
              className={`flex h-7 w-7 items-center justify-center border backdrop-blur-md transition ${
                saved
                  ? 'border-cinema-gold bg-cinema-gold text-cinema-black'
                  : 'border-white/25 bg-black/75 text-cinema-ivory hover:border-white'
              }`}
            >
              {saved ? <Check className="h-3.5 w-3.5" /> : <Bookmark className="h-3.5 w-3.5" />}
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setFeedback(movie, 'up');
              }}
              aria-label={`Thumbs up ${movie.title}`}
              aria-pressed={feedback === 'up'}
              className={`flex h-7 w-7 items-center justify-center border backdrop-blur-md transition ${
                feedback === 'up'
                  ? 'border-cinema-gold bg-cinema-gold text-cinema-black'
                  : 'border-white/25 bg-black/75 text-cinema-ivory hover:border-white'
              }`}
            >
              <ThumbsUp className="h-3 w-3" />
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setFeedback(movie, 'down');
              }}
              aria-label={`Thumbs down ${movie.title}`}
              aria-pressed={feedback === 'down'}
              className={`flex h-7 w-7 items-center justify-center border backdrop-blur-md transition ${
                feedback === 'down'
                  ? 'border-cinema-crimson bg-cinema-crimson text-white'
                  : 'border-white/25 bg-black/75 text-cinema-ivory hover:border-white'
              }`}
            >
              <ThumbsDown className="h-3 w-3" />
            </button>
          </div>

          {onPlayTrailer && (
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onPlayTrailer(movie);
              }}
              aria-label={
                progress ? `Resume ${movie.title}` : `Watch ${movie.title}`
              }
              className="pointer-events-auto inline-flex items-center gap-1 bg-cinema-ivory px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-cinema-black transition hover:bg-cinema-gold"
            >
              <Play className="h-2.5 w-2.5 fill-current" />
              {progress ? 'Resume' : 'Play'}
            </button>
          )}
        </div>

        {/* Minimal hairline playback progress */}
        {progress && progress.progressPercent > 0 && (
          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] bg-white/15"
            aria-label={`${progress.progressPercent}% watched`}
          >
            <div
              className="h-full bg-cinema-gold transition-all"
              style={{ width: `${progress.progressPercent}%` }}
            />
          </div>
        )}
      </div>

      <div className="mt-3.5 space-y-1">
        <div className="flex items-baseline justify-between gap-2">
          <Link
            to={`/movie/${movie.id}`}
            className="block truncate font-serif text-lg font-medium leading-snug text-cinema-ivory transition group-hover:text-cinema-gold"
          >
            {movie.title}
          </Link>
          <span className="shrink-0 font-mono text-[10px] text-cinema-muted">
            {movie.rating.toFixed(1)}
          </span>
        </div>

        <p className="truncate text-[11px] uppercase tracking-[0.14em] text-cinema-muted">
          {movie.releaseYear} · {movie.director}
        </p>

        {reasonBadge && (
          <p className="truncate text-[11px] text-cinema-gold/85">{reasonBadge}</p>
        )}
      </div>
    </article>
  );
}
