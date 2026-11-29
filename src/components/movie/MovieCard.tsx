import { Bookmark, Check, Play, Star, ThumbsDown, ThumbsUp } from 'lucide-react';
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
        palette: ['#182b3a', '#101014', '#d4b475'],
        motif: 'aperture',
        year: movie.releaseYear,
      })
    : movie.posterUrl;

  return (
    <article className="group relative flex flex-col">
      <div className="relative aspect-[2/3] w-full overflow-hidden rounded-lg border border-white/10 bg-cinema-surface shadow-poster transition-all duration-500 group-hover:-translate-y-1 group-hover:border-cinema-gold/45 group-hover:shadow-glow">
        <Link to={`/movie/${movie.id}`} className="block h-full w-full">
          <img
            src={posterSrc}
            alt={`${movie.title} poster`}
            loading="lazy"
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/90 via-black/15 to-transparent opacity-80 transition-opacity duration-300 group-hover:opacity-95" />
        </Link>

        {/* Top rating & watchlist badge */}
        <div className="pointer-events-none absolute inset-x-3 top-3 flex items-center justify-between">
          <span className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-black/70 px-2.5 py-1 font-mono text-[11px] font-medium text-cinema-ivory backdrop-blur-sm">
            <Star className="h-3 w-3 fill-cinema-gold text-cinema-gold" />
            {movie.rating.toFixed(1)}
          </span>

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
            className={`pointer-events-auto flex h-8 w-8 items-center justify-center rounded-full border backdrop-blur-md transition ${
              saved
                ? 'border-cinema-gold bg-cinema-gold text-cinema-black'
                : 'border-white/20 bg-black/60 text-cinema-ivory opacity-90 hover:border-cinema-gold hover:bg-black/85 md:opacity-0 md:group-hover:opacity-100'
            }`}
          >
            {saved ? <Check className="h-4 w-4" /> : <Bookmark className="h-3.5 w-3.5" />}
          </button>
        </div>

        {/* Bottom quick actions on hover */}
        <div className="pointer-events-none absolute inset-x-3 bottom-3 flex flex-col gap-2 transition-all duration-300 md:translate-y-2 md:opacity-0 md:group-hover:translate-y-0 md:group-hover:opacity-100">
          <div className="flex items-center justify-between gap-1.5">
            <div className="pointer-events-auto flex items-center gap-1">
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setFeedback(movie, 'up');
                }}
                aria-label={`Thumbs up ${movie.title}`}
                aria-pressed={feedback === 'up'}
                className={`flex h-7 w-7 items-center justify-center rounded-full border backdrop-blur-sm transition ${
                  feedback === 'up'
                    ? 'border-emerald-400 bg-emerald-500 text-cinema-black'
                    : 'border-white/20 bg-black/75 text-cinema-ivory hover:border-emerald-400/70'
                }`}
              >
                <ThumbsUp className="h-3.5 w-3.5" />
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
                className={`flex h-7 w-7 items-center justify-center rounded-full border backdrop-blur-sm transition ${
                  feedback === 'down'
                    ? 'border-cinema-crimson bg-cinema-crimson text-white'
                    : 'border-white/20 bg-black/75 text-cinema-ivory hover:border-cinema-crimson/70'
                }`}
              >
                <ThumbsDown className="h-3.5 w-3.5" />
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
                  progress ? `Resume ${movie.title}` : `Play trailer for ${movie.title}`
                }
                className="pointer-events-auto inline-flex items-center gap-1 rounded-full bg-cinema-ivory px-3 py-1.5 text-[10px] font-semibold uppercase tracking-widest text-cinema-black transition hover:bg-cinema-gold"
              >
                <Play className="h-3 w-3 fill-current" />
                {progress ? 'Resume' : 'Watch'}
              </button>
            )}
          </div>
        </div>

        {/* Continue watching progress bar */}
        {progress && progress.progressPercent > 0 && (
          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 h-1 bg-white/20"
            aria-label={`${progress.progressPercent}% watched`}
          >
            <div
              className="h-full bg-cinema-gold transition-all"
              style={{ width: `${progress.progressPercent}%` }}
            />
          </div>
        )}
      </div>

      <div className="mt-3 space-y-1">
        <div className="flex items-start justify-between gap-2">
          <Link
            to={`/movie/${movie.id}`}
            className="block truncate font-serif text-lg font-semibold leading-snug text-cinema-ivory transition group-hover:text-cinema-gold"
          >
            {movie.title}
          </Link>
          {feedback && (
            <span
              className={`mt-1 shrink-0 text-[10px] font-semibold uppercase ${
                feedback === 'up' ? 'text-emerald-400' : 'text-cinema-crimson'
              }`}
            >
              {feedback === 'up' ? 'Liked' : 'Disliked'}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2 text-xs text-cinema-muted">
          <span className="truncate">{movie.director}</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono text-[11px]">{movie.releaseYear}</span>
        </div>
        {reasonBadge ? (
          <p className="truncate text-[11px] font-medium text-cinema-gold/90">{reasonBadge}</p>
        ) : (
          <p className="truncate text-[11px] uppercase tracking-wider text-cinema-muted/75">
            {movie.genres.slice(0, 2).join(' · ')}
          </p>
        )}
      </div>
    </article>
  );
}
