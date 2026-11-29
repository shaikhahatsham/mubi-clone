import { CURATED_COLLECTIONS, MOCK_MOVIES } from '@/data/mockMovies';
import type { CuratedCollection, Genre, Movie, MovieQueryOptions } from '@/types/movie';

const API_BASE = import.meta.env.VITE_API_PROXY_URL?.trim() || '/api/tmdb';
const FORCE_MOCK = import.meta.env.VITE_USE_MOCK_DATA === 'true';

let proxyAvailable: boolean | null = FORCE_MOCK ? false : null;

function simulateLatency(ms = 140): Promise<void> {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

async function fetchFromProxy<T>(path: string): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: { Accept: 'application/json' },
  });

  if (response.status === 503) {
    proxyAvailable = false;
    throw new Error('TMDB_NOT_CONFIGURED');
  }

  if (!response.ok) {
    throw new Error(`Movie service responded with status ${response.status}`);
  }

  proxyAvailable = true;
  return (await response.json()) as T;
}

export async function getDataSourceStatus(): Promise<'tmdb' | 'mock'> {
  if (FORCE_MOCK) return 'mock';
  try {
    const res = await fetch(`${API_BASE}/health`, { headers: { Accept: 'application/json' } });
    if (!res.ok) return 'mock';
    const data = (await res.json()) as { tmdbConfigured?: boolean };
    return data.tmdbConfigured ? 'tmdb' : 'mock';
  } catch {
    return 'mock';
  }
}

export interface DiscoverResult {
  movies: Movie[];
  collection: CuratedCollection | null;
  source: 'tmdb' | 'mock';
}

export async function getAllMovies(
  options: MovieQueryOptions & { collectionId?: string | null; language?: string | null } = {}
): Promise<Movie[]> {
  const result = await discoverMovies(options);
  return result.movies;
}

export async function discoverMovies(
  options: MovieQueryOptions & { collectionId?: string | null; language?: string | null } = {}
): Promise<DiscoverResult> {
  if (proxyAvailable !== false) {
    try {
      const params = new URLSearchParams();
      if (options.genre && options.genre !== 'All') params.set('genre', options.genre);
      if (options.search) params.set('q', options.search);
      if (options.sortBy) params.set('sort', options.sortBy);
      if (options.collectionId) params.set('collection', options.collectionId);
      if (options.language) params.set('lang', options.language);

      const data = await fetchFromProxy<{
        source: 'tmdb';
        movies: Movie[];
        collection?: CuratedCollection;
      }>(`/movies?${params.toString()}`);

      return {
        movies: data.movies,
        collection: data.collection ?? null,
        source: 'tmdb',
      };
    } catch {
      // Fall back gracefully to curated mock archive
    }
  }

  await simulateLatency(130);

  let collection: CuratedCollection | null = null;
  let results = [...MOCK_MOVIES];

  if (options.collectionId) {
    collection = CURATED_COLLECTIONS.find((c) => c.id === options.collectionId) ?? null;
    if (collection) {
      results = getMoviesByIds(collection.movieIds);
    }
  }

  if (options.genre && options.genre !== 'All') {
    const selectedGenre = options.genre;
    results = results.filter((movie) => movie.genres.includes(selectedGenre));
  }

  if (options.language) {
    const langLower = options.language.toLowerCase();
    results = results.filter((movie) => movie.language.toLowerCase().includes(langLower));
  }

  if (options.search && options.search.trim().length > 0) {
    const query = options.search.trim().toLowerCase();
    results = results.filter(
      (movie) =>
        movie.title.toLowerCase().includes(query) ||
        movie.director.toLowerCase().includes(query) ||
        movie.country.toLowerCase().includes(query) ||
        movie.genres.some((g) => g.toLowerCase().includes(query)) ||
        movie.overview.toLowerCase().includes(query) ||
        String(movie.releaseYear).includes(query)
    );
  }

  switch (options.sortBy) {
    case 'rating':
      results.sort((a, b) => b.rating - a.rating);
      break;
    case 'year':
      results.sort((a, b) => b.releaseYear - a.releaseYear);
      break;
    case 'title':
      results.sort((a, b) => a.title.localeCompare(b.title));
      break;
    case 'featured':
    default:
      results.sort(
        (a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)) || b.rating - a.rating
      );
      break;
  }

  return { movies: results, collection, source: 'mock' };
}

export async function getMovieBundleById(id: number): Promise<{
  movie: Movie | null;
  related: Movie[];
  source: 'tmdb' | 'mock';
}> {
  if (proxyAvailable !== false) {
    try {
      const data = await fetchFromProxy<{
        source: 'tmdb';
        movie: Movie;
        related: Movie[];
      }>(`/movie?id=${id}`);
      return {
        movie: data.movie,
        related: data.related,
        source: 'tmdb',
      };
    } catch {
      // Fall back to mock catalog
    }
  }

  await simulateLatency(120);
  const movie = MOCK_MOVIES.find((item) => item.id === id) ?? null;
  const related = movie
    ? MOCK_MOVIES.filter(
        (candidate) =>
          candidate.id !== movie.id &&
          candidate.genres.some((genre) => movie.genres.includes(genre))
      )
        .sort((a, b) => b.rating - a.rating)
        .slice(0, 4)
    : [];

  return { movie, related, source: 'mock' };
}

export async function getMovieById(id: number): Promise<Movie | null> {
  const bundle = await getMovieBundleById(id);
  return bundle.movie;
}

export async function getHomepageCatalog(): Promise<{
  source: 'tmdb' | 'mock';
  heroMovies: Movie[];
  spotlightMovie: Movie;
  trendingMovies: Movie[];
  popularMovies: Movie[];
  catalogPool: Movie[];
  collections: CuratedCollection[];
}> {
  if (proxyAvailable !== false) {
    try {
      const data = await fetchFromProxy<{
        source: 'tmdb';
        heroMovies: Movie[];
        spotlightMovie: Movie;
        trendingMovies: Movie[];
        popularMovies: Movie[];
        catalogPool?: Movie[];
        collections: CuratedCollection[];
      }>('/homepage');

      const fallbackPool = new Map<number, Movie>();
      for (const m of [...data.heroMovies, ...data.trendingMovies, ...data.popularMovies]) {
        fallbackPool.set(m.id, m);
      }

      return {
        ...data,
        catalogPool: data.catalogPool ?? Array.from(fallbackPool.values()),
      };
    } catch {
      // Fall back to mock catalog
    }
  }

  await simulateLatency(150);

  const heroMovies = MOCK_MOVIES.filter((m) => m.featured);
  const spotlightMovie = heroMovies[1] ?? MOCK_MOVIES[0];
  const trendingMovies = MOCK_MOVIES.filter((m) => m.trending);
  const popularMovies = MOCK_MOVIES.filter((m) => m.popular);

  return {
    source: 'mock',
    heroMovies,
    spotlightMovie,
    trendingMovies,
    popularMovies,
    catalogPool: MOCK_MOVIES,
    collections: CURATED_COLLECTIONS,
  };
}

/**
 * Fetches additional TMDB movies matching the user's preferred genres/languages
 * so recommendations contain authentic matches even outside trending/popular lists.
 */
export async function fetchPreferenceSupplement(
  genres: Genre[],
  languages: string[]
): Promise<Movie[]> {
  if (proxyAvailable === false) return [];

  const queries: Array<Promise<DiscoverResult>> = [];

  if (genres[0]) {
    queries.push(discoverMovies({ genre: genres[0], sortBy: 'rating' }));
  }
  if (genres[1]) {
    queries.push(discoverMovies({ genre: genres[1], sortBy: 'featured' }));
  }
  const nonEnglishLang = languages.find((l) => l.toLowerCase() !== 'english');
  if (nonEnglishLang) {
    queries.push(discoverMovies({ language: nonEnglishLang, sortBy: 'rating' }));
  }

  if (queries.length === 0) return [];

  const settled = await Promise.allSettled(queries);
  const merged = new Map<number, Movie>();
  for (const res of settled) {
    if (res.status === 'fulfilled') {
      for (const movie of res.value.movies) {
        merged.set(movie.id, movie);
      }
    }
  }
  return Array.from(merged.values());
}

export function getAllGenres(): Genre[] {
  return [
    'Action',
    'Animation',
    'Arthouse',
    'Comedy',
    'Crime',
    'Documentary',
    'Drama',
    'Fantasy',
    'History',
    'Horror',
    'Mystery',
    'Romance',
    'Sci-Fi',
    'Thriller',
  ];
}

export function getMoviesByIds(ids: number[]): Movie[] {
  const map = new Map(MOCK_MOVIES.map((movie) => [movie.id, movie]));
  return ids.map((id) => map.get(id)).filter((m): m is Movie => Boolean(m));
}
