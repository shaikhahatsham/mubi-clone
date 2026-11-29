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
      className="group relative flex min-h-[240px] flex-col justify-end overflow-hidden rounded-xl border border-white/10 bg-cinema-surface p-6 transition-all duration-500 hover:-translate-y-1 hover:border-cinema-gold/45 hover:shadow-glow"
    >
      <img
        src={collection.coverUrl}
        alt={collection.title}
        className="absolute inset-0 h-full w-full object-cover opacity-65 transition-transform duration-700 group-hover:scale-105"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-cinema-black via-cinema-black/75 to-black/25" />

      <div className="relative z-10 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span
            className="text-[10px] font-semibold uppercase tracking-editorial"
            style={{ color: collection.accentColor }}
          >
            {collection.subtitle}
          </span>
          <span className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-black/50 text-cinema-ivory transition group-hover:border-cinema-gold group-hover:bg-cinema-gold group-hover:text-cinema-black">
            <ArrowUpRight className="h-4 w-4" />
          </span>
        </div>

        <h3 className="font-serif text-2xl font-semibold leading-tight text-cinema-ivory">
          {collection.title}
        </h3>
        <p className="line-clamp-2 text-xs leading-relaxed text-cinema-muted">
          {collection.description}
        </p>
      </div>
    </Link>
  );
}
