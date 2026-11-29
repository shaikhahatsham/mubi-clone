import { Film, Search, SlidersHorizontal, X } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { MovieCard } from '@/components/movie/MovieCard';
import { ErrorState } from '@/components/ui/ErrorState';
import { LoadingSkeleton } from '@/components/ui/LoadingSkeleton';
import { CURATED_COLLECTIONS } from '@/data/mockMovies';
import { getAllGenres, getAllMovies, getMoviesByIds } from '@/services/movieService';
import type { Genre, Movie, MovieQueryOptions } from '@/types/movie';

interface DiscoverPageProps {
  onPlayTrailer: (movie: Movie) => void;
}

export function DiscoverPage({ onPlayTrailer }: DiscoverPageProps) {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialGenre = (searchParams.get('genre') as Genre | null) ?? 'All';
  const initialQuery = searchParams.get('q') ?? '';
  const initialSort = (searchParams.get('sort') as MovieQueryOptions['sortBy']) ?? 'featured';
  const activeCollectionId = searchParams.get('collection');

  const [selectedGenre, setSelectedGenre] = useState<Genre | 'All'>(initialGenre);
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [sortBy, setSortBy] = useState<NonNullable<MovieQueryOptions['sortBy']>>(initialSort);
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const genres = useMemo(() => ['All' as const, ...getAllGenres()], []);

  const activeCollection = useMemo(
    () => CURATED_COLLECTIONS.find((c) => c.id === activeCollectionId) ?? null,
    [activeCollectionId]
  );

  // Sync URL query params into local state when navigating from links/footer/hero
  useEffect(() => {
    setSelectedGenre((searchParams.get('genre') as Genre | null) ?? 'All');
    setSearchQuery(searchParams.get('q') ?? '');
    setSortBy((searchParams.get('sort') as MovieQueryOptions['sortBy']) ?? 'featured');
  }, [searchParams]);

  const loadMovies = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      if (activeCollection) {
        let collectionFilms = getMoviesByIds(activeCollection.movieIds);
        if (selectedGenre !== 'All') {
          collectionFilms = collectionFilms.filter((m) => m.genres.includes(selectedGenre));
        }
        if (searchQuery.trim()) {
          const q = searchQuery.trim().toLowerCase();
          collectionFilms = collectionFilms.filter(
            (m) =>
              m.title.toLowerCase().includes(q) ||
              m.director.toLowerCase().includes(q)
          );
        }
        setMovies(collectionFilms);
      } else {
        const fetched = await getAllMovies({
          genre: selectedGenre,
          search: searchQuery,
          sortBy,
        });
        setMovies(fetched);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load catalogue.');
    } finally {
      setLoading(false);
    }
  }, [activeCollection, selectedGenre, searchQuery, sortBy]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadMovies();
    }, 100);
    return () => window.clearTimeout(timer);
  }, [loadMovies]);

  const updateFilterParam = (key: string, value: string | null) => {
    const next = new URLSearchParams(searchParams);
    if (!value || value === 'All') {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    setSearchParams(next, { replace: true });
  };

  const resetAllFilters = () => {
    setSearchParams({}, { replace: true });
  };

  return (
    <div className="mx-auto max-w-7xl px-6 pt-28 pb-16 sm:px-10">
      {/* Header */}
      <div className="border-b border-white/10 pb-8">
        <p className="text-[11px] font-semibold uppercase tracking-editorial text-cinema-gold">
          {activeCollection ? `Curated Programme · ${activeCollection.curator}` : 'Complete Catalogue'}
        </p>
        <div className="mt-2 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <h1 className="font-serif text-4xl font-semibold text-cinema-ivory sm:text-5xl">
              {activeCollection ? activeCollection.title : 'Discover Films'}
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-cinema-muted">
              {activeCollection
                ? activeCollection.description
                : 'Filter our curated library by genre, search by filmmaker or country, and preview trailers directly.'}
            </p>
          </div>

          {activeCollection && (
            <button
              type="button"
              onClick={() => updateFilterParam('collection', null)}
              className="inline-flex items-center gap-2 self-start rounded-full border border-white/15 px-4 py-2 text-xs uppercase tracking-widest text-cinema-ivory transition hover:border-cinema-gold"
            >
              <X className="h-3.5 w-3.5" />
              Exit Collection
            </button>
          )}
        </div>
      </div>

      {/* Controls: Search + Sort */}
      <div className="mt-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative flex-1 max-w-xl">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-cinema-muted" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => {
              const nextVal = e.target.value;
              setSearchQuery(nextVal);
              updateFilterParam('q', nextVal.trim() ? nextVal : null);
            }}
            placeholder="Filter by title, director, country, or year..."
            aria-label="Filter movies"
            className="w-full rounded-full border border-white/15 bg-cinema-surface py-3 pl-11 pr-10 text-sm text-cinema-ivory placeholder:text-cinema-muted focus:border-cinema-gold/60 focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                updateFilterParam('q', null);
              }}
              aria-label="Clear search query"
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-cinema-muted hover:text-cinema-ivory"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5 text-xs uppercase tracking-widest text-cinema-muted">
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Sort
          </span>
          <select
            value={sortBy}
            onChange={(e) => {
              const val = e.target.value as NonNullable<MovieQueryOptions['sortBy']>;
              setSortBy(val);
              updateFilterParam('sort', val);
            }}
            aria-label="Sort movies"
            className="rounded-full border border-white/15 bg-cinema-surface px-4 py-2.5 text-xs font-medium uppercase tracking-wider text-cinema-ivory focus:border-cinema-gold/60 focus:outline-none"
          >
            <option value="featured">Curated Order</option>
            <option value="rating">Highest Rated</option>
            <option value="year">Newest Release</option>
            <option value="title">Title (A–Z)</option>
          </select>
        </div>
      </div>

      {/* Genre Pills */}
      <div className="mt-6 flex flex-wrap gap-2" role="group" aria-label="Filter by genre">
        {genres.map((genre) => {
          const active = selectedGenre === genre;
          return (
            <button
              key={genre}
              type="button"
              onClick={() => {
                setSelectedGenre(genre);
                updateFilterParam('genre', genre);
              }}
              className={`rounded-full border px-4 py-1.5 text-xs font-medium uppercase tracking-wider transition ${
                active
                  ? 'border-cinema-gold bg-cinema-gold text-cinema-black'
                  : 'border-white/10 bg-cinema-surface text-cinema-ivory/80 hover:border-white/30 hover:text-cinema-ivory'
              }`}
            >
              {genre}
            </button>
          );
        })}
      </div>

      {/* Catalogue Grid */}
      <div className="mt-10">
        {loading ? (
          <LoadingSkeleton variant="grid" />
        ) : error ? (
          <ErrorState message={error} onRetry={() => void loadMovies()} />
        ) : movies.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-white/10 bg-cinema-surface/50 px-6 py-20 text-center">
            <Film className="mb-4 h-10 w-10 text-cinema-muted" />
            <h2 className="font-serif text-2xl font-semibold text-cinema-ivory">
              No films match your selection
            </h2>
            <p className="mt-2 max-w-md text-sm text-cinema-muted">
              Adjust your search keywords or reset genre filters to explore the full curated archive.
            </p>
            <button
              type="button"
              onClick={resetAllFilters}
              className="mt-6 rounded-full bg-cinema-ivory px-5 py-2.5 text-xs font-semibold uppercase tracking-widest text-cinema-black transition hover:bg-cinema-gold"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <>
            <p className="mb-6 font-mono text-xs uppercase tracking-widest text-cinema-muted">
              Showing {movies.length} {movies.length === 1 ? 'Film' : 'Films'}
            </p>
            <div className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 lg:grid-cols-4">
              {movies.map((movie) => (
                <MovieCard key={movie.id} movie={movie} onPlayTrailer={onPlayTrailer} />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
