import { ExternalLink, Film, Loader2, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { getMovieById } from '@/services/movieService';
import type { Movie } from '@/types/movie';

interface TrailerModalProps {
  movie: Movie | null;
  onClose: () => void;
}

export function TrailerModal({ movie, onClose }: TrailerModalProps) {
  const [resolvedMovie, setResolvedMovie] = useState<Movie | null>(movie);
  const [loadingTrailer, setLoadingTrailer] = useState(false);

  useEffect(() => {
    setResolvedMovie(movie);
    if (!movie || movie.trailerYoutubeId) {
      setLoadingTrailer(false);
      return;
    }

    let cancelled = false;
    setLoadingTrailer(true);

    getMovieById(movie.id)
      .then((detailed) => {
        if (!cancelled && detailed) {
          setResolvedMovie(detailed);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoadingTrailer(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [movie]);

  useEffect(() => {
    if (!movie) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [movie, onClose]);

  if (!movie) return null;

  const activeMovie = resolvedMovie ?? movie;
  const youtubeId = activeMovie.trailerYoutubeId;
  const embedUrl = youtubeId
    ? `https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1&rel=0&modestbranding=1`
    : null;
  const watchUrl = youtubeId
    ? `https://www.youtube.com/watch?v=${youtubeId}`
    : `https://www.youtube.com/results?search_query=${encodeURIComponent(
        `${activeMovie.title} ${activeMovie.releaseYear} official trailer`
      )}`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-md animate-fade-in sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="trailer-modal-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-5xl overflow-hidden rounded-2xl border border-white/15 bg-cinema-charcoal shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4 sm:px-6">
          <div className="min-w-0 pr-4">
            <p className="text-[11px] font-medium uppercase tracking-editorial text-cinema-gold">
              Official Trailer · {activeMovie.releaseYear}
            </p>
            <h2
              id="trailer-modal-title"
              className="truncate font-serif text-xl font-semibold text-cinema-ivory sm:text-2xl"
            >
              {activeMovie.title}
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <a
              href={watchUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden items-center gap-1.5 rounded-full border border-white/15 px-3.5 py-1.5 text-xs font-medium text-cinema-ivory/80 transition hover:border-cinema-gold/60 hover:text-cinema-ivory sm:inline-flex"
            >
              YouTube
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close trailer modal"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/5 text-cinema-ivory transition hover:border-white/35 hover:bg-white/15"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="relative aspect-video w-full bg-black">
          {loadingTrailer ? (
            <div className="flex h-full flex-col items-center justify-center gap-3 text-cinema-muted">
              <Loader2 className="h-8 w-8 animate-spin text-cinema-gold" />
              <span className="text-xs uppercase tracking-widest">Loading official trailer...</span>
            </div>
          ) : embedUrl ? (
            <iframe
              src={embedUrl}
              title={`${activeMovie.title} trailer`}
              className="h-full w-full border-0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
            />
          ) : (
            <div className="flex h-full flex-col items-center justify-center px-6 text-center">
              <Film className="mb-3 h-10 w-10 text-cinema-gold/70" />
              <p className="font-serif text-xl text-cinema-ivory">
                Trailer embed unavailable
              </p>
              <p className="mt-1 max-w-md text-sm text-cinema-muted">
                This title does not have an embedded preview right now. You can search for the official trailer on YouTube.
              </p>
              <a
                href={watchUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 inline-flex items-center gap-2 rounded-full bg-cinema-ivory px-5 py-2.5 text-xs font-semibold uppercase tracking-widest text-cinema-black transition hover:bg-cinema-gold"
              >
                Search on YouTube
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 bg-cinema-black/60 px-5 py-3.5 text-xs text-cinema-muted sm:px-6">
          <span>
            Directed by <strong className="font-medium text-cinema-ivory">{activeMovie.director}</strong> ·{' '}
            {activeMovie.country} · {activeMovie.runtimeMinutes} min
          </span>
          <a
            href={watchUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-cinema-gold hover:underline sm:hidden"
          >
            Open on YouTube <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      </div>
    </div>
  );
}
