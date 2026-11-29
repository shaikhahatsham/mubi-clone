import { CURATED_COLLECTIONS, MOCK_MOVIES } from '@/data/mockMovies';
import type { CuratedCollection, Genre, Movie, MovieQueryOptions } from '@/types/movie';

const API_PROXY_URL = import.meta.env.VITE_API_PROXY_URL?.trim() ?? '';
const USE_MOCK_DATA = import.meta.env.VITE_USE_MOCK_DATA !== 'false' || API_PROXY_URL.length === 0;

function simulateLatency(ms = 180): Promise<void> {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

async function fetchFromProxy<T>(path: string): Promise<T> {
  const response = await fetch(`${API_PROXY_URL}${path}`, {
    headers: { Accept: 'application/json' },
  });
  if (!response.ok) {
    throw new Error(`Movie service responded with status ${response.status}`);
  }
  return (await response.json()) as T;
}

export async function getAllMovies(options: MovieQueryOptions = {}): Promise<Movie[]> {
  if (!USE_MOCK_DATA) {
    try {
      const params = new URLSearchParams();
      if (options.genre && options.genre !== 'All') params.set('genre', options.genre);
      if (options.search) params.set('q', options.search);
      if (options.sortBy) params.set('sort', options.sortBy);
      return await fetchFromProxy<Movie[]>(`/movies?${params.toString()}`);
    } catch {
      // Fall back to curated mock catalog if proxy is unreachable
    }
  }

  await simulateLatency(160);

  let results = [...MOCK_MOVIES];

  if (options.genre && options.genre !== 'All') {
    const selectedGenre = options.genre;
    results = results.filter((movie) => movie.genres.includes(selectedGenre));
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
      results.sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)) || b.rating - a.rating);
      break;
  }

  return results;
}

export async function getMovieById(id: number): Promise<Movie | null> {
  if (!USE_MOCK_DATA) {
    try {
      return await fetchFromProxy<Movie>(`/movies/${id}`);
    } catch {
      // Fall back to local mock catalog
    }
  }

  await simulateLatency(140);
  return MOCK_MOVIES.find((movie) => movie.id === id) ?? null;
}

export async function getRelatedMovies(movie: Movie, limit = 4): Promise<Movie[]> {
  await simulateLatency(100);
  return MOCK_MOVIES.filter(
    (candidate) =>
      candidate.id !== movie.id &&
      candidate.genres.some((genre) => movie.genres.includes(genre))
  )
    .sort((a, b) => b.rating - a.rating)
    .slice(0, limit);
}

export async function getHomepageCatalog(): Promise<{
  heroMovies: Movie[];
  spotlightMovie: Movie;
  trendingMovies: Movie[];
  popularMovies: Movie[];
  collections: CuratedCollection[];
}> {
  if (!USE_MOCK_DATA) {
    try {
      return await fetchFromProxy('/homepage');
    } catch {
      // Fall back to mock catalog
    }
  }

  await simulateLatency(180);

  const heroMovies = MOCK_MOVIES.filter((m) => m.featured);
  const spotlightMovie = heroMovies[1] ?? MOCK_MOVIES[0];
  const trendingMovies = MOCK_MOVIES.filter((m) => m.trending);
  const popularMovies = MOCK_MOVIES.filter((m) => m.popular);

  return {
    heroMovies,
    spotlightMovie,
    trendingMovies,
    popularMovies,
    collections: CURATED_COLLECTIONS,
  };
}

export function getAllGenres(): Genre[] {
  const genreSet = new Set<Genre>();
  for (const movie of MOCK_MOVIES) {
    for (const genre of movie.genres) {
      genreSet.add(genre);
    }
  }
  return Array.from(genreSet).sort((a, b) => a.localeCompare(b));
}

export function getMoviesByIds(ids: number[]): Movie[] {
  const map = new Map(MOCK_MOVIES.map((movie) => [movie.id, movie]));
  return ids.map((id) => map.get(id)).filter((m): m is Movie => Boolean(m));
}
