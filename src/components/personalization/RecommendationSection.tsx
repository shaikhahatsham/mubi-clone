import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { MovieCard } from '@/components/movie/MovieCard';
import type { Movie } from '@/types/movie';
import type { RecommendedMovie } from '@/types/personalization';

interface RecommendationSectionProps {
  eyebrow: string;
  title: string;
  subtitle?: string;
  items: RecommendedMovie[];
  viewAllTo?: string;
  emptyText?: string;
  onPlayTrailer: (movie: Movie) => void;
}

export function RecommendationSection({
  eyebrow,
  title,
  subtitle,
  items,
  viewAllTo = '/discover',
  emptyText,
  onPlayTrailer,
}: RecommendationSectionProps) {
  if (items.length === 0 && !emptyText) return null;

  return (
    <section className="mx-auto max-w-7xl px-6 py-12 sm:px-10">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-white/[0.07] pb-4">
        <div>
          <p className="text-[10px] font-medium uppercase tracking-[0.26em] text-cinema-gold">
            {eyebrow}
          </p>
          <h2 className="mt-1 font-serif text-3xl font-normal text-cinema-ivory sm:text-4xl">
            {title}
          </h2>
          {subtitle && <p className="mt-1 text-xs text-cinema-muted">{subtitle}</p>}
        </div>

        <Link
          to={viewAllTo}
          className="group inline-flex shrink-0 items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.2em] text-cinema-muted transition hover:text-cinema-ivory"
        >
          Explore
          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
        </Link>
      </div>

      {items.length === 0 && emptyText ? (
        <div className="border border-white/[0.07] bg-cinema-charcoal/50 px-6 py-10 text-center text-xs tracking-wide text-cinema-muted">
          {emptyText}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 lg:grid-cols-5">
          {items.slice(0, 5).map(({ movie, reasons }) => (
            <MovieCard
              key={movie.id}
              movie={movie}
              reasonBadge={reasons[0]}
              onPlayTrailer={onPlayTrailer}
            />
          ))}
        </div>
      )}
    </section>
  );
}
