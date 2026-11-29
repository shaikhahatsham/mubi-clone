import { Bookmark, Check, ChevronLeft, ChevronRight, Info, Play, Star } from 'lucide-react';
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
    }, 8000);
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
      className="relative isolate min-h-[76vh] w-full overflow-hidden border-b border-white/10 bg-cinema-black pt-20 sm:min-h-[82vh]"
    >
      {/* Backdrop layer */}
      <div className="absolute inset-0 -z-10">
        <img
          key={activeMovie.id}
          src={activeMovie.backdropUrl}
          alt={`${activeMovie.title} backdrop`}
          className="h-full w-full object-cover opacity-80 transition-opacity duration-700"
        />
        <div className="cinema-vignette absolute inset-0" />
        <div className="absolute inset-0 bg-gradient-to-r from-cinema-black via-cinema-black/70 to-transparent" />
      </div>

      <div className="mx-auto flex min-h-[calc(76vh-5rem)] max-w-7xl flex-col justify-end px-6 pb-14 pt-12 sm:min-h-[calc(82vh-5rem)] sm:px-10 sm:pb-16">
        <div className="max-w-2xl space-y-5 animate-fade-up" key={`meta-${activeMovie.id}`}>
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-cinema-gold/40 bg-cinema-gold/15 px-3 py-1 font-medium uppercase tracking-editorial text-cinema-gold">
              Now Showing
            </span>
            <span className="font-mono text-cinema-ivory/80">{activeMovie.releaseYear}</span>
            <span className="text-cinema-muted">·</span>
            <span className="text-cinema-ivory/80">{activeMovie.country}</span>
            <span className="text-cinema-muted">·</span>
            <span className="inline-flex items-center gap-1 font-mono text-cinema-ivory">
              <Star className="h-3.5 w-3.5 fill-cinema-gold text-cinema-gold" />
              {activeMovie.rating.toFixed(1)}
            </span>
          </div>

          <div>
            <p className="text-xs font-medium uppercase tracking-widePlus text-cinema-muted">
              A Film by {activeMovie.director}
            </p>
            <h1 className="mt-2 font-serif text-4xl font-semibold leading-[1.05] tracking-tight text-cinema-ivory sm:text-6xl lg:text-7xl">
              {activeMovie.title}
            </h1>
          </div>

          <p className="max-w-xl text-sm leading-relaxed text-cinema-ivory/80 sm:text-base">
            {activeMovie.overview}
          </p>

          <div className="flex flex-wrap items-center gap-2 text-[11px] uppercase tracking-widest text-cinema-muted">
            {activeMovie.genres.map((genre) => (
              <Link
                key={genre}
                to={`/discover?genre=${encodeURIComponent(genre)}`}
                className="rounded-full border border-white/10 bg-white/5 px-3 py-1 transition hover:border-cinema-gold/50 hover:text-cinema-ivory"
              >
                {genre}
              </Link>
            ))}
            <span className="px-1 font-mono">{activeMovie.runtimeMinutes} MIN</span>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => onPlayTrailer(activeMovie)}
              className="inline-flex items-center gap-2.5 rounded-full bg-cinema-ivory px-6 py-3 text-xs font-semibold uppercase tracking-widest text-cinema-black transition hover:bg-cinema-gold"
            >
              <Play className="h-4 w-4 fill-current" />
              Watch Trailer
            </button>

            <button
              type="button"
              onClick={() => toggleWatchlist(activeMovie.id)}
              className={`inline-flex items-center gap-2 rounded-full border px-5 py-3 text-xs font-semibold uppercase tracking-widest transition ${
                saved
                  ? 'border-cinema-gold bg-cinema-gold/20 text-cinema-gold'
                  : 'border-white/20 bg-black/40 text-cinema-ivory backdrop-blur-sm hover:border-white/45 hover:bg-white/10'
              }`}
            >
              {saved ? <Check className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
              {saved ? 'In Watchlist' : 'Add to Watchlist'}
            </button>

            <Link
              to={`/movie/${activeMovie.id}`}
              className="inline-flex items-center gap-2 rounded-full border border-white/15 px-5 py-3 text-xs font-medium uppercase tracking-widest text-cinema-ivory/85 transition hover:border-white/40 hover:text-cinema-ivory"
            >
              <Info className="h-4 w-4" />
              Film Notes
            </Link>
          </div>
        </div>

        {/* Slide switcher */}
        {movies.length > 1 && (
          <div className="mt-10 flex items-center justify-between border-t border-white/10 pt-5">
            <div className="flex items-center gap-2">
              {movies.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-label={`Show featured film ${item.title}`}
                  className={`h-1.5 rounded-full transition-all ${
                    idx === activeIndex
                      ? 'w-10 bg-cinema-gold'
                      : 'w-4 bg-white/25 hover:bg-white/45'
                  }`}
                />
              ))}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={goPrev}
                aria-label="Previous featured film"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-black/40 text-cinema-ivory transition hover:border-white/40 hover:bg-white/10"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={goNext}
                aria-label="Next featured film"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-black/40 text-cinema-ivory transition hover:border-white/40 hover:bg-white/10"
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
