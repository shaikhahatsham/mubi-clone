import { useState } from 'react';
import { Link } from 'react-router-dom';
import type { PersonSummary } from '@/types/person';
import { createPosterDataUrl } from '@/utils/cinemaArt';

interface PersonCardProps {
  person: PersonSummary;
  reasonBadge?: string;
}

export function PersonCard({ person, reasonBadge }: PersonCardProps) {
  const [imgFailed, setImgFailed] = useState(false);

  const portraitSrc = imgFailed
    ? createPosterDataUrl({
        title: person.name,
        subtitle: person.role,
        palette: ['#141418', '#09090b', '#c9a96e'],
        motif: 'aperture',
      })
    : person.profileUrl;

  return (
    <article className="group flex flex-col">
      <Link
        to={`/person/${person.id}`}
        className="relative aspect-[3/4] w-full overflow-hidden rounded-sm border border-white/[0.07] bg-cinema-surface shadow-poster transition-all duration-500 group-hover:border-cinema-gold/45"
      >
        <img
          src={portraitSrc}
          alt={person.name}
          loading="lazy"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.03]"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-60 transition-opacity duration-300 group-hover:opacity-90" />
      </Link>

      <div className="mt-3.5 space-y-1">
        <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-cinema-gold">
          {person.role}
        </p>
        <Link
          to={`/person/${person.id}`}
          className="block truncate font-serif text-lg font-medium leading-snug text-cinema-ivory transition group-hover:text-cinema-gold"
        >
          {person.name}
        </Link>
        {reasonBadge ? (
          <p className="truncate text-[11px] text-cinema-ivory/80">{reasonBadge}</p>
        ) : (
          <p className="truncate text-[11px] text-cinema-muted">
            {person.knownForTitles.slice(0, 2).join(' · ') || person.knownForDepartment}
          </p>
        )}
      </div>
    </article>
  );
}
