import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CollectionCard } from '@/components/movie/CollectionCard';
import { FeaturedSpotlight } from '@/components/movie/FeaturedSpotlight';
import { HeroBanner } from '@/components/movie/HeroBanner';
import { MovieCarousel } from '@/components/movie/MovieCarousel';
import { ContinueWatchingSection } from '@/components/personalization/ContinueWatchingSection';
import { MoodCollectionsSection } from '@/components/personalization/MoodCollectionsSection';
import { MoodSelectorBar } from '@/components/personalization/MoodSelectorBar';
import { RecommendationSection } from '@/components/personalization/RecommendationSection';
import { ExplorePeopleSection } from '@/components/people/ExplorePeopleSection';
import { ErrorState } from '@/components/ui/ErrorState';
import { LoadingSkeleton } from '@/components/ui/LoadingSkeleton';
import { usePersonalization } from '@/context/PersonalizationContext';
import { useWatchlist } from '@/context/WatchlistContext';
import { fetchPreferenceSupplement, getHomepageCatalog } from '@/services/movieService';
import { generateRecommendations } from '@/services/recommendationEngine';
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
  catalogPool: Movie[];
  collections: CuratedCollection[];
}

export function HomePage({ onPlayTrailer }: HomePageProps) {
  const [data, setData] = useState<HomeData | null>(null);
  const [supplementMovies, setSupplementMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const {
    preferences,
    activeMood,
    feedbackMap,
    continueWatchingMap,
    watchedHistory,
  } = usePersonalization();
  const { watchlistMovies } = useWatchlist();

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

  // Fetch extra TMDB candidates tailored to user's selected genres/languages
  useEffect(() => {
    if (!data || data.source !== 'tmdb') return;
    let cancelled = false;

    fetchPreferenceSupplement(preferences.favoriteGenres, preferences.preferredLanguages)
      .then((extra) => {
        if (!cancelled && extra.length > 0) {
          setSupplementMovies(extra);
        }
      })
      .catch(() => {
        // Non-blocking supplement; primary catalogPool remains available
      });

    return () => {
      cancelled = true;
    };
  }, [data, preferences.favoriteGenres, preferences.preferredLanguages]);

  const combinedCatalog = useMemo(() => {
    if (!data) return [];
    const map = new Map<number, Movie>();
    for (const m of data.catalogPool) map.set(m.id, m);
    for (const m of supplementMovies) {
      if (!map.has(m.id)) map.set(m.id, m);
    }
    return Array.from(map.values());
  }, [data, supplementMovies]);

  const recommendations = useMemo(() => {
    if (combinedCatalog.length === 0) return null;
    return generateRecommendations({
      catalog: combinedCatalog,
      preferences,
      activeMood,
      watchlistMovies,
      feedbackMap,
      continueWatching: continueWatchingMap,
      watchedHistory,
    });
  }, [
    combinedCatalog,
    preferences,
    activeMood,
    watchlistMovies,
    feedbackMap,
    continueWatchingMap,
    watchedHistory,
  ]);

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

      {/* Mood Switcher & Edit Taste Bar */}
      <MoodSelectorBar />

      {/* Continue Watching (automatically visible when playback progress exists) */}
      <ContinueWatchingSection onResumeMovie={onPlayTrailer} />

      {/* Personalized Recommendation Sections */}
      {recommendations && (
        <>
          <RecommendationSection
            eyebrow="MUBI NEXT · Tailored For You"
            title="Recommended For You"
            subtitle={`Ranked for your ${preferences.favoriteGenres.slice(0, 3).join(', ')} preferences, ${preferences.preferredLanguages.slice(0, 2).join('/')} language taste, and ${activeMood} mood.`}
            items={recommendations.recommendedForYou}
            viewAllTo="/discover"
            onPlayTrailer={onPlayTrailer}
          />

          <RecommendationSection
            eyebrow="Similarity Engine"
            title={
              recommendations.becauseYouLiked.anchorMovie
                ? `Because You Liked ${recommendations.becauseYouLiked.anchorMovie.title}`
                : 'Because You Liked…'
            }
            subtitle={
              recommendations.becauseYouLiked.anchorMovie
                ? `Films sharing genres, language, or sensibility with ${recommendations.becauseYouLiked.anchorMovie.title}.`
                : 'Tap Thumbs Up or save any film to unlock tailored similarity suggestions.'
            }
            items={recommendations.becauseYouLiked.items}
            emptyText="Rate a film with Thumbs Up or add one to your Watchlist to generate personalized similarity matches."
            onPlayTrailer={onPlayTrailer}
          />

          <RecommendationSection
            eyebrow={`Mood Selection · ${activeMood}`}
            title="Movies Matching Your Mood"
            subtitle={`Hand-scored for a ${activeMood.toLowerCase()} screening session.`}
            items={recommendations.matchingYourMood}
            onPlayTrailer={onPlayTrailer}
          />

          {/* Mood-Based Visual Collections using actual movie posters */}
          <MoodCollectionsSection
            collections={recommendations.moodCollections}
            onPlayTrailer={onPlayTrailer}
          />
        </>
      )}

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

      <ExplorePeopleSection />

      {recommendations && (
        <>
          <RecommendationSection
            eyebrow="Expand Your Horizon"
            title="Discover Something New"
            subtitle="Acclaimed selections outside your usual favourite genres."
            items={recommendations.discoverSomethingNew}
            onPlayTrailer={onPlayTrailer}
          />

          <RecommendationSection
            eyebrow="Under-the-Radar Acclaim"
            title="Hidden Gems"
            subtitle="High-rated international and independent cinema awaiting discovery."
            items={recommendations.hiddenGems}
            onPlayTrailer={onPlayTrailer}
          />
        </>
      )}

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
