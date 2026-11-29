import { ArrowRight } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { PersonCard } from '@/components/people/PersonCard';
import { usePersonalization } from '@/context/PersonalizationContext';
import { useWatchlist } from '@/context/WatchlistContext';
import { getPeopleCatalog, recommendPeople } from '@/services/peopleService';
import type { PersonRole, PersonSummary } from '@/types/person';

export function ExplorePeopleSection() {
  const [people, setPeople] = useState<PersonSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [roleFilter, setRoleFilter] = useState<PersonRole | 'All'>('All');

  const { preferences, feedbackMap, continueWatchingMap, watchedHistory } = usePersonalization();
  const { watchlistMovies } = useWatchlist();

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    getPeopleCatalog()
      .then((res) => {
        if (!cancelled) {
          setPeople(res.people);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const recommendedPeople = useMemo(() => {
    if (people.length === 0) return [];
    return recommendPeople({
      peoplePool: people,
      preferences,
      watchlistMovies,
      feedbackMap,
      continueWatching: continueWatchingMap,
      watchedHistory,
    }).slice(0, 5);
  }, [people, preferences, watchlistMovies, feedbackMap, continueWatchingMap, watchedHistory]);

  const filteredPopular = useMemo(() => {
    const base =
      roleFilter === 'All' ? people : people.filter((person) => person.role === roleFilter);
    return base.slice(0, 5);
  }, [people, roleFilter]);

  if (!loading && people.length === 0) return null;

  return (
    <div className="space-y-6">
      {/* Recommended Actors & Directors */}
      {recommendedPeople.length > 0 && (
        <section className="mx-auto max-w-7xl px-6 py-12 sm:px-10">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-white/[0.07] pb-4">
            <div>
              <p className="text-[10px] font-medium uppercase tracking-[0.26em] text-cinema-gold">
                MUBI NEXT · Talent Affinity
              </p>
              <h2 className="mt-1 font-serif text-3xl font-normal text-cinema-ivory sm:text-4xl">
                Recommended Actors &amp; Directors
              </h2>
              <p className="mt-1 text-xs text-cinema-muted">
                Matched to your favourite genres, watch history, and film feedback.
              </p>
            </div>

            <Link
              to="/people"
              className="group inline-flex shrink-0 items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.2em] text-cinema-muted transition hover:text-cinema-ivory"
            >
              Search All Talent
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 lg:grid-cols-5">
            {recommendedPeople.map(({ person, reason }) => (
              <PersonCard key={person.id} person={person} reasonBadge={reason} />
            ))}
          </div>
        </section>
      )}

      {/* Explore by Actors & Directors */}
      <section className="mx-auto max-w-7xl px-6 py-12 sm:px-10">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-white/[0.07] pb-4">
          <div>
            <p className="text-[10px] font-medium uppercase tracking-[0.26em] text-cinema-gold">
              Auteurs &amp; Performers
            </p>
            <h2 className="mt-1 font-serif text-3xl font-normal text-cinema-ivory sm:text-4xl">
              Explore by Actors &amp; Directors
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-5">
            <div className="flex items-center gap-4 border-r border-white/10 pr-5" role="group">
              {(['All', 'Director', 'Actor'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setRoleFilter(tab)}
                  className={`text-[11px] font-medium uppercase tracking-[0.2em] transition ${
                    roleFilter === tab
                      ? 'text-cinema-ivory underline decoration-cinema-gold underline-offset-4'
                      : 'text-cinema-muted hover:text-cinema-ivory'
                  }`}
                >
                  {tab === 'All' ? 'All' : `${tab}s`}
                </button>
              ))}
            </div>

            <Link
              to="/people"
              className="group inline-flex shrink-0 items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.2em] text-cinema-muted transition hover:text-cinema-ivory"
            >
              View Directory
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-5">
            {Array.from({ length: 5 }).map((_, idx) => (
              <div key={idx} className="animate-pulse space-y-3">
                <div className="aspect-[3/4] w-full bg-cinema-surface" />
                <div className="h-3 w-1/3 bg-white/10" />
                <div className="h-4 w-2/3 bg-white/10" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 lg:grid-cols-5">
            {filteredPopular.map((person) => (
              <PersonCard key={person.id} person={person} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
