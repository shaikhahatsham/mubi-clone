import { Bookmark, Check, ChevronLeft, ChevronRight, Play } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useWatchlist } from '@/context/WatchlistContext';
import type { Movie } from '@/types/movie';

interface HeroBannerProps {
  movies: Movie[];
  onPlayTrailer: (movie: Movie) => void;
}

export function HeroBanner({ movies, onPlayTrailer }: HeroBannerProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const { isInWatchlist, toggleWatchlist } = useWatchlist();

  useEffect(() => {
    if (movies.length <= 1) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % movies.length);
    }, 9000);
    return () => window.clearInterval(timer);
  }, [movies.length]);

  if (movies.length === 0) return null;

  const activeMovie = movies[activeIndex] ?? movies[0];
  const saved = isInWatchlist(activeMovie.id);

  const goPrev = () => setActiveIndex((prev) => (prev - 1 + movies.length) % movies.length);
  const goNext = () => setActiveIndex((prev) => (prev + 1) % movies.length);

  return (
    <section
      aria-label="Featured cinema"
      className="relative isolate min-h-[82vh] w-full overflow-hidden border-b border-white/[0.07] bg-cinema-black pt-16 sm:min-h-[86vh]"
    >
      {/* Backdrop */}
      <div className="absolute inset-0 -z-10">
        <img
          key={activeMovie.id}
          src={activeMovie.backdropUrl}
          alt={`${activeMovie.title} backdrop`}
          className="h-full w-full object-cover opacity-75 transition-opacity duration-1000"
        />
        <div className="cinema-vignette absolute inset-0" />
        <div className="absolute inset-0 bg-gradient-to-r from-cinema-black via-cinema-black/65 to-transparent" />
      </div>

      <div className="mx-auto flex min-h-[calc(82vh-4rem)] max-w-7xl flex-col justify-end px-6 pb-12 pt-16 sm:min-h-[calc(86vh-4rem)] sm:px-10 sm:pb-16">
        <div className="max-w-2xl space-y-5 animate-fade-up" key={`meta-${activeMovie.id}`}>
          <p className="font-mono text-[11px] uppercase tracking-[0.26em] text-cinema-gold">
            Now Showing · {activeMovie.releaseYear} · {activeMovie.country} · ★{' '}
            {activeMovie.rating.toFixed(1)}
          </p>

          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.28em] text-cinema-muted">
              Directed by {activeMovie.director}
            </p>
            <h1 className="mt-2 font-serif text-5xl font-normal leading-[1.02] tracking-tight text-cinema-ivory sm:text-7xl">
              {activeMovie.title}
            </h1>
          </div>

          <p className="line-clamp-3 max-w-xl text-sm leading-relaxed text-cinema-ivory/75 sm:text-base">
            {activeMovie.overview}
          </p>

          <p className="text-[11px] uppercase tracking-[0.22em] text-cinema-muted">
            {activeMovie.genres.slice(0, 3).join('  /  ')} · {activeMovie.runtimeMinutes} Min
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-3">
            <button
              type="button"
              onClick={() => onPlayTrailer(activeMovie)}
              className="inline-flex items-center gap-2.5 bg-cinema-ivory px-7 py-3.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-cinema-black transition hover:bg-cinema-gold"
            >
              <Play className="h-3.5 w-3.5 fill-current" />
              Watch Trailer
            </button>

            <button
              type="button"
              onClick={() => toggleWatchlist(activeMovie)}
              className={`inline-flex items-center gap-2 border px-6 py-3.5 text-[11px] font-medium uppercase tracking-[0.22em] transition ${
                saved
                  ? 'border-cinema-gold bg-cinema-gold/10 text-cinema-gold'
                  : 'border-white/20 bg-black/30 text-cinema-ivory hover:border-white/50'
              }`}
            >
              {saved ? <Check className="h-3.5 w-3.5" /> : <Bookmark className="h-3.5 w-3.5" />}
              {saved ? 'In Watchlist' : 'Watchlist'}
            </button>

            <Link
              to={`/movie/${activeMovie.id}`}
              className="px-4 py-3.5 text-[11px] font-medium uppercase tracking-[0.22em] text-cinema-muted underline-offset-4 transition hover:text-cinema-ivory hover:underline"
            >
              Film Notes
            </Link>
          </div>
        </div>

        {/* Minimal line indicator */}
        {movies.length > 1 && (
          <div className="mt-12 flex items-center justify-between border-t border-white/[0.08] pt-5">
            <div className="flex items-center gap-3">
              {movies.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-label={`Show featured film ${item.title}`}
                  className={`h-px transition-all duration-300 ${
                    idx === activeIndex
                      ? 'w-12 bg-cinema-gold'
                      : 'w-5 bg-white/20 hover:bg-white/45'
                  }`}
                />
              ))}
            </div>

            <div className="flex items-center gap-4 text-cinema-muted">
              <button
                type="button"
                onClick={goPrev}
                aria-label="Previous featured film"
                className="transition hover:text-cinema-ivory"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <span className="font-mono text-[11px]">
                0{activeIndex + 1} / 0{movies.length}
              </span>
              <button
                type="button"
                onClick={goNext}
                aria-label="Next featured film"
                className="transition hover:text-cinema-ivory"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
