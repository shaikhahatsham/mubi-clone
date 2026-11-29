import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { CuratedCollection } from '@/types/movie';

interface CollectionCardProps {
  collection: CuratedCollection;
}

export function CollectionCard({ collection }: CollectionCardProps) {
  return (
    <Link
      to={`/discover?collection=${encodeURIComponent(collection.id)}`}
      className="group relative flex min-h-[240px] flex-col justify-end overflow-hidden border border-white/[0.08] bg-cinema-surface p-7 transition-all duration-500 hover:border-cinema-gold/45"
    >
      <img
        src={collection.coverUrl}
        alt={collection.title}
        className="absolute inset-0 h-full w-full object-cover opacity-55 transition-transform duration-700 group-hover:scale-105"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-cinema-black via-cinema-black/80 to-black/25" />

      <div className="relative z-10 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[10px] font-medium uppercase tracking-[0.24em] text-cinema-gold">
            {collection.subtitle}
          </span>
          <ArrowUpRight className="h-4 w-4 text-cinema-muted transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-cinema-gold" />
        </div>

        <h3 className="font-serif text-2xl font-normal leading-tight text-cinema-ivory sm:text-3xl">
          {collection.title}
        </h3>
        <p className="line-clamp-2 text-xs leading-relaxed text-cinema-muted">
          {collection.description}
        </p>
      </div>
    </Link>
  );
}
