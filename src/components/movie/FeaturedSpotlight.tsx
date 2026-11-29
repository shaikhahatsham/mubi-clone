import { ArrowRight, Play } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { Movie } from '@/types/movie';

interface FeaturedSpotlightProps {
  movie: Movie;
  onPlayTrailer: (movie: Movie) => void;
}

export function FeaturedSpotlight({ movie, onPlayTrailer }: FeaturedSpotlightProps) {
  return (
    <section className="mx-auto max-w-7xl px-6 py-14 sm:px-10">
      <div className="overflow-hidden border border-white/[0.08] bg-cinema-charcoal">
        <div className="grid items-center gap-8 lg:grid-cols-[1.25fr_1fr]">
          <div className="relative aspect-video w-full overflow-hidden lg:aspect-auto lg:h-full lg:min-h-[400px]">
            <img
              src={movie.backdropUrl}
              alt={`${movie.title} featured still`}
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-cinema-charcoal via-transparent to-transparent lg:bg-gradient-to-r lg:from-transparent lg:to-cinema-charcoal" />
          </div>

          <div className="space-y-5 p-8 sm:p-12 lg:pl-4">
            <p className="text-[10px] font-medium uppercase tracking-[0.26em] text-cinema-gold">
              Film of the Day · Editorial Spotlight
            </p>

            <div>
              <h2 className="font-serif text-3xl font-normal text-cinema-ivory sm:text-5xl">
                {movie.title}
              </h2>
              <p className="mt-2 text-[11px] uppercase tracking-[0.2em] text-cinema-muted">
                {movie.director} · {movie.releaseYear} · {movie.runtimeMinutes} Min
              </p>
            </div>

            {movie.curatedNote && (
              <blockquote className="border-l border-cinema-gold/50 pl-4 font-serif text-lg italic leading-relaxed text-cinema-ivory/85">
                “{movie.curatedNote}”
              </blockquote>
            )}

            <p className="line-clamp-3 text-sm leading-relaxed text-cinema-muted">
              {movie.overview}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => onPlayTrailer(movie)}
                className="inline-flex items-center gap-2 bg-cinema-ivory px-6 py-3 text-[11px] font-semibold uppercase tracking-[0.22em] text-cinema-black transition hover:bg-cinema-gold"
              >
                <Play className="h-3.5 w-3.5 fill-current" />
                Play Trailer
              </button>
              <Link
                to={`/movie/${movie.id}`}
                className="inline-flex items-center gap-2 border border-white/15 px-6 py-3 text-[11px] font-medium uppercase tracking-[0.22em] text-cinema-ivory transition hover:border-cinema-gold hover:text-cinema-gold"
              >
                Explore Film
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
