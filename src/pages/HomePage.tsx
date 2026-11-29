import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CollectionCard } from '@/components/movie/CollectionCard';
import { FeaturedSpotlight } from '@/components/movie/FeaturedSpotlight';
import { HeroBanner } from '@/components/movie/HeroBanner';
import { MovieCarousel } from '@/components/movie/MovieCarousel';
import { ErrorState } from '@/components/ui/ErrorState';
import { LoadingSkeleton } from '@/components/ui/LoadingSkeleton';
import { getHomepageCatalog } from '@/services/movieService';
import type { CuratedCollection, Movie } from '@/types/movie';

interface HomePageProps {
  onPlayTrailer: (movie: Movie) => void;
}

interface HomeData {
  source: 'tmdb' | 'mock';
  heroMovies: Movie[];
  spotlightMovie: Movie;
  trendingMovies: Movie[];
  popularMovies: Movie[];
  collections: CuratedCollection[];
}

export function HomePage({ onPlayTrailer }: HomePageProps) {
  const [data, setData] = useState<HomeData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadCatalog = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const catalog = await getHomepageCatalog();
      setData(catalog);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not fetch homepage catalog.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadCatalog();
  }, [loadCatalog]);

  if (loading) {
    return (
      <div>
        <LoadingSkeleton variant="hero" />
        <div className="mx-auto max-w-7xl px-6 py-12 sm:px-10">
          <LoadingSkeleton variant="row" />
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="px-6 pt-32 pb-20">
        <ErrorState
          message={error ?? 'No cinema data returned.'}
          onRetry={() => void loadCatalog()}
        />
      </div>
    );
  }

  return (
    <div>
      <HeroBanner movies={data.heroMovies} onPlayTrailer={onPlayTrailer} />

      <FeaturedSpotlight movie={data.spotlightMovie} onPlayTrailer={onPlayTrailer} />

      <MovieCarousel
        eyebrow="In Rotation Now"
        title="Trending Cinema"
        movies={data.trendingMovies}
        viewAllTo="/discover?sort=featured"
        onPlayTrailer={onPlayTrailer}
      />

      <MovieCarousel
        eyebrow="Audience Acclaim"
        title="Popular Selections"
        movies={data.popularMovies}
        viewAllTo="/discover?sort=rating"
        onPlayTrailer={onPlayTrailer}
      />

      {/* Curated Collections */}
      <section className="mx-auto max-w-7xl px-6 py-12 sm:px-10">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4 border-b border-white/10 pb-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-editorial text-cinema-gold">
              Programme Notes · {data.source === 'tmdb' ? 'Live TMDB Feed' : 'Curated Archive'}
            </p>
            <h2 className="mt-1 font-serif text-3xl font-semibold text-cinema-ivory sm:text-4xl">
              Curated Collections
            </h2>
          </div>
          <Link
            to="/discover"
            className="text-xs font-medium uppercase tracking-widest text-cinema-muted transition hover:text-cinema-ivory"
          >
            Browse All Films
          </Link>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {data.collections.map((collection) => (
            <CollectionCard key={collection.id} collection={collection} />
          ))}
        </div>
      </section>
    </div>
  );
}
