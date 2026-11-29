import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { Movie } from '@/types/movie';
import { MovieCard } from './MovieCard';

interface MovieCarouselProps {
  eyebrow: string;
  title: string;
  movies: Movie[];
  viewAllTo?: string;
  onPlayTrailer: (movie: Movie) => void;
}

export function MovieCarousel({
  eyebrow,
  title,
  movies,
  viewAllTo = '/discover',
  onPlayTrailer,
}: MovieCarouselProps) {
  if (movies.length === 0) return null;

  return (
    <section className="mx-auto max-w-7xl px-6 py-12 sm:px-10">
      <div className="mb-8 flex items-end justify-between gap-4 border-b border-white/[0.07] pb-4">
        <div>
          <p className="text-[10px] font-medium uppercase tracking-[0.26em] text-cinema-gold">
            {eyebrow}
          </p>
          <h2 className="mt-1 font-serif text-3xl font-normal text-cinema-ivory sm:text-4xl">
            {title}
          </h2>
        </div>

        <Link
          to={viewAllTo}
          className="group inline-flex shrink-0 items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.2em] text-cinema-muted transition hover:text-cinema-ivory"
        >
          View All
          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 lg:grid-cols-5">
        {movies.slice(0, 5).map((movie) => (
          <MovieCard key={movie.id} movie={movie} onPlayTrailer={onPlayTrailer} />
        ))}
      </div>
    </section>
  );
}
