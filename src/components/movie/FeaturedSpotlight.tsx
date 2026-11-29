import { ArrowRight, Play, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { Movie } from '@/types/movie';

interface FeaturedSpotlightProps {
  movie: Movie;
  onPlayTrailer: (movie: Movie) => void;
}

export function FeaturedSpotlight({ movie, onPlayTrailer }: FeaturedSpotlightProps) {
  return (
    <section className="mx-auto max-w-7xl px-6 py-12 sm:px-10">
      <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-cinema-charcoal">
        <div className="grid items-center gap-8 lg:grid-cols-[1.2fr_1fr]">
          <div className="relative aspect-video w-full overflow-hidden lg:aspect-auto lg:h-full lg:min-h-[380px]">
            <img
              src={movie.backdropUrl}
              alt={`${movie.title} featured still`}
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-cinema-charcoal via-transparent to-transparent lg:bg-gradient-to-r lg:from-transparent lg:to-cinema-charcoal" />
          </div>

          <div className="space-y-5 p-6 sm:p-10 lg:pl-2">
            <div className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-editorial text-cinema-gold">
              <Sparkles className="h-3.5 w-3.5" />
              Film of the Day · Curated Spotlight
            </div>

            <div>
              <h2 className="font-serif text-3xl font-semibold text-cinema-ivory sm:text-4xl">
                {movie.title}
              </h2>
              <p className="mt-1 text-xs uppercase tracking-widest text-cinema-muted">
                {movie.director} · {movie.releaseYear} · {movie.runtimeMinutes} min
              </p>
            </div>

            {movie.curatedNote && (
              <blockquote className="border-l-2 border-cinema-gold/60 pl-4 font-serif text-lg italic leading-relaxed text-cinema-ivory/90">
                “{movie.curatedNote}”
              </blockquote>
            )}

            <p className="text-sm leading-relaxed text-cinema-muted">{movie.overview}</p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => onPlayTrailer(movie)}
                className="inline-flex items-center gap-2 rounded-full bg-cinema-ivory px-5 py-2.5 text-xs font-semibold uppercase tracking-widest text-cinema-black transition hover:bg-cinema-gold"
              >
                <Play className="h-3.5 w-3.5 fill-current" />
                Play Trailer
              </button>
              <Link
                to={`/movie/${movie.id}`}
                className="inline-flex items-center gap-2 rounded-full border border-white/15 px-5 py-2.5 text-xs font-medium uppercase tracking-widest text-cinema-ivory transition hover:border-cinema-gold/50 hover:text-cinema-gold"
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
