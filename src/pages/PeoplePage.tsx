import { Search, Users, X } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { PersonCard } from '@/components/people/PersonCard';
import { ErrorState } from '@/components/ui/ErrorState';
import { usePersonalization } from '@/context/PersonalizationContext';
import { useWatchlist } from '@/context/WatchlistContext';
import { getPeopleCatalog, recommendPeople } from '@/services/peopleService';
import type { PersonRole, PersonSummary } from '@/types/person';

export function PeoplePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') ?? '';
  const initialRole = (searchParams.get('role') as PersonRole | 'All' | null) ?? 'All';

  const [query, setQuery] = useState(initialQuery);
  const [role, setRole] = useState<PersonRole | 'All'>(initialRole);
  const [people, setPeople] = useState<PersonSummary[]>([]);
  const [dataSource, setDataSource] = useState<'tmdb' | 'mock'>('mock');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const { preferences, feedbackMap, continueWatchingMap, watchedHistory } = usePersonalization();
  const { watchlistMovies } = useWatchlist();

  const loadPeople = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await getPeopleCatalog({ query, role });
      setPeople(result.people);
      setDataSource(result.source);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load actors and directors.');
    } finally {
      setLoading(false);
    }
  }, [query, role]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadPeople();
    }, 180);
    return () => window.clearTimeout(timer);
  }, [loadPeople]);

  const updateParam = (key: string, value: string | null) => {
    const next = new URLSearchParams(searchParams);
    if (!value || value === 'All') {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    setSearchParams(next, { replace: true });
  };

  const recommended = useMemo(() => {
    if (query.trim().length > 0 || people.length === 0) return [];
    return recommendPeople({
      peoplePool: people,
      preferences,
      watchlistMovies,
      feedbackMap,
      continueWatching: continueWatchingMap,
      watchedHistory,
    }).slice(0, 5);
  }, [query, people, preferences, watchlistMovies, feedbackMap, continueWatchingMap, watchedHistory]);

  return (
    <div className="mx-auto max-w-7xl px-6 pt-28 pb-16 sm:px-10">
      <div className="border-b border-white/[0.08] pb-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-[10px] font-medium uppercase tracking-[0.26em] text-cinema-gold">
            Auteurs &amp; Performers
          </p>
          <span className="border border-white/10 px-3 py-1 font-mono text-[10px] uppercase tracking-widest text-cinema-muted">
            {dataSource === 'tmdb' ? 'Live TMDB Talent' : 'Curated Talent Archive'}
          </span>
        </div>

        <h1 className="mt-2 font-serif text-4xl font-normal text-cinema-ivory sm:text-5xl">
          Explore by Actors &amp; Directors
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-cinema-muted">
          Discover cinema through the filmmakers and performers you admire. Search any actor or
          director to explore their biography and filmography.
        </p>
      </div>

      {/* Search & Role Tabs */}
      <div className="mt-8 flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div className="relative max-w-xl flex-1">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-cinema-muted" />
          <input
            type="search"
            value={query}
            onChange={(e) => {
              const val = e.target.value;
              setQuery(val);
              updateParam('q', val.trim() ? val : null);
            }}
            placeholder="Search actors or directors by name..."
            aria-label="Search actors and directors"
            className="w-full border border-white/15 bg-cinema-charcoal py-3 pl-11 pr-10 text-sm text-cinema-ivory placeholder:text-cinema-muted focus:border-cinema-gold/60 focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                updateParam('q', null);
              }}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-cinema-muted hover:text-cinema-ivory"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-6 border-b border-white/[0.06] pb-1" role="group">
          {(['All', 'Director', 'Actor'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => {
                setRole(tab);
                updateParam('role', tab);
              }}
              className={`pb-2 text-[11px] font-medium uppercase tracking-[0.2em] transition ${
                role === tab
                  ? 'border-b border-cinema-gold text-cinema-ivory'
                  : 'text-cinema-muted hover:text-cinema-ivory'
              }`}
            >
              {tab === 'All' ? 'All Talent' : `${tab}s`}
            </button>
          ))}
        </div>
      </div>

      {/* Recommended Strip when browsing */}
      {recommended.length > 0 && !loading && (
        <section className="mt-12">
          <div className="mb-6 border-b border-white/[0.07] pb-3">
            <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-cinema-gold">
              Personalized For You
            </p>
            <h2 className="mt-1 font-serif text-2xl font-normal text-cinema-ivory sm:text-3xl">
              Recommended Actors &amp; Directors
            </h2>
          </div>

          <div className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 lg:grid-cols-5">
            {recommended.map(({ person, reason }) => (
              <PersonCard key={`rec-${person.id}`} person={person} reasonBadge={reason} />
            ))}
          </div>
        </section>
      )}

      {/* Main Directory Grid */}
      <section className="mt-12">
        <div className="mb-6 flex items-baseline justify-between border-b border-white/[0.07] pb-3">
          <h2 className="font-serif text-2xl font-normal text-cinema-ivory sm:text-3xl">
            {query.trim() ? `Results for “${query.trim()}”` : 'Popular Directors & Actors'}
          </h2>
          {!loading && (
            <span className="font-mono text-[11px] uppercase tracking-widest text-cinema-muted">
              {people.length} Profiles
            </span>
          )}
        </div>

        {loading ? (
          <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-5">
            {Array.from({ length: 10 }).map((_, idx) => (
              <div key={idx} className="animate-pulse space-y-3">
                <div className="aspect-[3/4] w-full bg-cinema-surface" />
                <div className="h-3 w-1/3 bg-white/10" />
                <div className="h-4 w-2/3 bg-white/10" />
              </div>
            ))}
          </div>
        ) : error ? (
          <ErrorState message={error} onRetry={() => void loadPeople()} />
        ) : people.length === 0 ? (
          <div className="border border-white/[0.08] bg-cinema-charcoal/50 px-6 py-16 text-center">
            <Users className="mx-auto mb-3 h-8 w-8 text-cinema-muted" />
            <h3 className="font-serif text-2xl text-cinema-ivory">No matching profiles found</h3>
            <p className="mt-1 text-xs text-cinema-muted">
              Try searching for another actor or director name.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 lg:grid-cols-5">
            {people.map((person) => (
              <PersonCard key={person.id} person={person} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
