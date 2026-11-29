import type { CastMember, CuratedCollection, Genre, Movie, MovieQueryOptions } from '../src/types/movie.js';
import type { PersonProfile, PersonRole, PersonSummary } from '../src/types/person.js';

export interface TmdbCredentials {
  apiKey?: string;
  readAccessToken?: string;
}

interface TmdbGenreItem {
  id: number;
  name: string;
}

interface TmdbVideoItem {
  key: string;
  site: string;
  type: string;
  official?: boolean;
}

interface TmdbCastItem {
  id?: number;
  name: string;
  character?: string;
  profile_path?: string | null;
}

interface TmdbCrewItem {
  id?: number;
  name: string;
  job?: string;
}

interface TmdbRawMovie {
  id: number;
  title: string;
  original_title?: string;
  tagline?: string;
  overview?: string;
  release_date?: string;
  runtime?: number | null;
  vote_average?: number;
  vote_count?: number;
  poster_path?: string | null;
  backdrop_path?: string | null;
  genre_ids?: number[];
  genres?: TmdbGenreItem[];
  original_language?: string;
  production_countries?: Array<{ name: string; iso_3166_1: string }>;
  spoken_languages?: Array<{ english_name: string }>;
  credits?: {
    cast?: TmdbCastItem[];
    crew?: TmdbCrewItem[];
  };
  videos?: {
    results?: TmdbVideoItem[];
  };
  recommendations?: {
    results?: TmdbRawMovie[];
  };
}

interface TmdbListResponse {
  results: TmdbRawMovie[];
}

const TMDB_BASE_URL = 'https://api.themoviedb.org/3';
const TMDB_IMAGE_BASE = 'https://image.tmdb.org/t/p';

const TMDB_ID_TO_GENRE: Record<number, Genre> = {
  28: 'Action',
  12: 'Adventure',
  16: 'Animation',
  35: 'Comedy',
  80: 'Crime',
  99: 'Documentary',
  18: 'Drama',
  14: 'Fantasy',
  36: 'History',
  27: 'Horror',
  9648: 'Mystery',
  10749: 'Romance',
  878: 'Sci-Fi',
  53: 'Thriller',
};

const GENRE_TO_TMDB_ID: Partial<Record<Genre, number>> = {
  Action: 28,
  Adventure: 12,
  Animation: 16,
  Comedy: 35,
  Crime: 80,
  Documentary: 99,
  Drama: 18,
  Fantasy: 14,
  History: 36,
  Horror: 27,
  Mystery: 9648,
  Romance: 10749,
  'Sci-Fi': 878,
  Thriller: 53,
};

const LANGUAGE_TO_CODE: Record<string, string> = {
  english: 'en',
  hindi: 'hi',
  french: 'fr',
  korean: 'ko',
  japanese: 'ja',
  spanish: 'es',
  italian: 'it',
  german: 'de',
  chinese: 'zh',
  cantonese: 'cn',
};

const LANGUAGE_LABELS: Record<string, string> = {
  en: 'English',
  fr: 'French',
  ko: 'Korean',
  ja: 'Japanese',
  zh: 'Chinese',
  cn: 'Cantonese',
  es: 'Spanish',
  it: 'Italian',
  de: 'German',
  pt: 'Portuguese',
  hi: 'Hindi',
  sv: 'Swedish',
  da: 'Danish',
};

export function getServerTmdbCredentials(): TmdbCredentials {
  const proc = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process;
  return {
    apiKey: proc?.env?.TMDB_API_KEY,
    readAccessToken: proc?.env?.TMDB_READ_ACCESS_TOKEN,
  };
}

export function hasTmdbCredentials(creds: TmdbCredentials): boolean {
  return Boolean(creds.readAccessToken?.trim() || creds.apiKey?.trim());
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

function buildFallbackSvg(title: string, aspect: 'poster' | 'backdrop'): string {
  const w = aspect === 'poster' ? 600 : 1280;
  const h = aspect === 'poster' ? 900 : 720;
  const safe = title.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#17171d"/>
        <stop offset="100%" stop-color="#070709"/>
      </linearGradient>
    </defs>
    <rect width="${w}" height="${h}" fill="url(#g)"/>
    <text x="50%" y="50%" text-anchor="middle" fill="#d4b475" font-family="Georgia, serif" font-size="32">${safe.slice(0, 26)}</text>
  </svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

function mapGenres(raw: TmdbRawMovie): Genre[] {
  const mapped: Genre[] = [];
  if (raw.genres) {
    for (const item of raw.genres) {
      const g = TMDB_ID_TO_GENRE[item.id];
      if (g && !mapped.includes(g)) mapped.push(g);
    }
  } else if (raw.genre_ids) {
    for (const id of raw.genre_ids) {
      const g = TMDB_ID_TO_GENRE[id];
      if (g && !mapped.includes(g)) mapped.push(g);
    }
  }
  if (mapped.length === 0) {
    mapped.push('Drama');
  }
  return mapped;
}

function pickYoutubeTrailerKey(videos?: TmdbVideoItem[]): string | undefined {
  if (!videos || videos.length === 0) return undefined;
  const youtube = videos.filter((v) => v.site === 'YouTube' && Boolean(v.key));
  const preferred =
    youtube.find((v) => v.type === 'Trailer' && v.official) ??
    youtube.find((v) => v.type === 'Trailer') ??
    youtube.find((v) => v.type === 'Teaser') ??
    youtube[0];
  return preferred?.key;
}

function mapTmdbMovie(
  raw: TmdbRawMovie,
  flags: { featured?: boolean; trending?: boolean; popular?: boolean } = {}
): Movie {
  const releaseDate = raw.release_date || '2024-01-01';
  const releaseYear = Number.parseInt(releaseDate.slice(0, 4), 10) || 2024;
  const directorEntry = raw.credits?.crew?.find((member) => member.job === 'Director');
  const director = directorEntry?.name ?? 'Featured Selection';
  const directorId = directorEntry?.id;

  const cast: CastMember[] = (raw.credits?.cast ?? []).slice(0, 6).map((member) => ({
    id: member.id,
    name: member.name,
    role: member.character || 'Cast',
    profileUrl: member.profile_path ? `${TMDB_IMAGE_BASE}/w185${member.profile_path}` : undefined,
  }));

  const langCode = raw.original_language ?? 'en';
  const language =
    raw.spoken_languages?.[0]?.english_name ??
    LANGUAGE_LABELS[langCode] ??
    langCode.toUpperCase();

  const country =
    raw.production_countries?.[0]?.name ??
    (langCode === 'en' ? 'International' : language);

  return {
    id: raw.id,
    slug: slugify(raw.title || String(raw.id)),
    title: raw.title,
    originalTitle:
      raw.original_title && raw.original_title !== raw.title ? raw.original_title : undefined,
    tagline: raw.tagline?.trim() || 'Selected for the MUBI discovery archive.',
    overview:
      raw.overview?.trim() ||
      'Synopsis currently unavailable for this archival selection.',
    director,
    directorId,
    country,
    language,
    releaseDate,
    releaseYear,
    runtimeMinutes: raw.runtime ?? 112,
    rating: Number((raw.vote_average ?? 7.5).toFixed(1)),
    voteCount: raw.vote_count ?? 0,
    genres: mapGenres(raw),
    posterUrl: raw.poster_path
      ? `${TMDB_IMAGE_BASE}/w500${raw.poster_path}`
      : buildFallbackSvg(raw.title, 'poster'),
    backdropUrl: raw.backdrop_path
      ? `${TMDB_IMAGE_BASE}/w1280${raw.backdrop_path}`
      : raw.poster_path
        ? `${TMDB_IMAGE_BASE}/w1280${raw.poster_path}`
        : buildFallbackSvg(raw.title, 'backdrop'),
    trailerYoutubeId: pickYoutubeTrailerKey(raw.videos?.results),
    featured: flags.featured,
    trending: flags.trending,
    popular: flags.popular,
    cast,
  };
}

async function tmdbFetch<T>(
  path: string,
  creds: TmdbCredentials,
  query: Record<string, string> = {}
): Promise<T> {
  const url = new URL(`${TMDB_BASE_URL}${path}`);
  for (const [key, value] of Object.entries(query)) {
    if (value) url.searchParams.set(key, value);
  }

  const headers: Record<string, string> = {
    Accept: 'application/json',
  };

  if (creds.readAccessToken?.trim()) {
    headers.Authorization = `Bearer ${creds.readAccessToken.trim()}`;
  } else if (creds.apiKey?.trim()) {
    url.searchParams.set('api_key', creds.apiKey.trim());
  } else {
    throw new Error('TMDB credentials are not configured on the server.');
  }

  let response: Response;
  try {
    response = await fetch(url.toString(), { headers });
  } catch {
    response = await fetch(url.toString(), { headers });
  }
  if (!response.ok) {
    throw new Error(`TMDB API returned HTTP ${response.status}`);
  }
  return (await response.json()) as T;
}

async function fetchMovieWithDetails(id: number, creds: TmdbCredentials): Promise<TmdbRawMovie> {
  return tmdbFetch<TmdbRawMovie>(`/movie/${id}`, creds, {
    language: 'en-US',
    append_to_response: 'credits,videos,recommendations',
  });
}

const COLLECTION_PRESETS: Array<{
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  curator: string;
  description: string;
  accentColor: string;
  discoverParams: Record<string, string>;
}> = [
  {
    id: 'col-world-laureates',
    slug: 'world-cinema-laureates',
    title: 'World Cinema Laureates',
    subtitle: 'Curated Acclaim · International',
    curator: 'MUBI Editorial',
    description:
      'Critically acclaimed international features celebrated across global festivals.',
    accentColor: '#d4b475',
    discoverParams: {
      sort_by: 'vote_average.desc',
      'vote_count.gte': '500',
      'vote_average.gte': '7.8',
      with_genres: '18',
    },
  },
  {
    id: 'col-midnight-noir',
    slug: 'midnight-noir-thrillers',
    title: 'Midnight Shadows & Neo-Noir',
    subtitle: 'Mystery · Crime · Thriller',
    curator: 'Guest Programmer',
    description:
      'Atmospheric mysteries, moral labyrinths, and razor-sharp suspense cinema.',
    accentColor: '#5ca4a9',
    discoverParams: {
      sort_by: 'popularity.desc',
      'vote_count.gte': '350',
      'vote_average.gte': '7.2',
      with_genres: '9648,53',
    },
  },
  {
    id: 'col-speculative-futures',
    slug: 'architectures-of-tomorrow',
    title: 'Architectures of Tomorrow',
    subtitle: 'Speculative · Sci-Fi',
    curator: 'MUBI Editorial',
    description:
      'Visionary science fiction and expansive worlds built on atmosphere and ideas.',
    accentColor: '#e88b3a',
    discoverParams: {
      sort_by: 'vote_average.desc',
      'vote_count.gte': '800',
      'vote_average.gte': '7.3',
      with_genres: '878',
    },
  },
  {
    id: 'col-animated-visions',
    slug: 'handcrafted-animation',
    title: 'Handcrafted Visions & Animation',
    subtitle: 'Animation · Fantasy',
    curator: 'Festival Desk',
    description:
      'Luminous animated storytelling for attentive audiences of every generation.',
    accentColor: '#6ba4ff',
    discoverParams: {
      sort_by: 'vote_average.desc',
      'vote_count.gte': '600',
      'vote_average.gte': '7.6',
      with_genres: '16',
    },
  },
];

export async function getTmdbHomepageData(creds: TmdbCredentials): Promise<{
  source: 'tmdb';
  heroMovies: Movie[];
  spotlightMovie: Movie;
  trendingMovies: Movie[];
  popularMovies: Movie[];
  catalogPool: Movie[];
  collections: CuratedCollection[];
}> {
  const [trendingRes, popularRes, topRatedRes] = await Promise.all([
    tmdbFetch<TmdbListResponse>('/trending/movie/week', creds, { language: 'en-US' }),
    tmdbFetch<TmdbListResponse>('/movie/popular', creds, { language: 'en-US', page: '1' }),
    tmdbFetch<TmdbListResponse>('/movie/top_rated', creds, { language: 'en-US', page: '1' }),
  ]);

  // Enrich top 4 hero/spotlight candidates with credits & YouTube trailer keys
  const heroCandidates = trendingRes.results.slice(0, 4);
  const enrichedHeroRaw = await Promise.all(
    heroCandidates.map((item) =>
      fetchMovieWithDetails(item.id, creds).catch(() => item)
    )
  );

  const heroMovies = enrichedHeroRaw.map((raw) =>
    mapTmdbMovie(raw, { featured: true, trending: true })
  );

  const spotlightRaw = topRatedRes.results.find(
    (candidate) => !heroCandidates.some((h) => h.id === candidate.id)
  ) ?? topRatedRes.results[0];

  const enrichedSpotlightRaw = spotlightRaw
    ? await fetchMovieWithDetails(spotlightRaw.id, creds).catch(() => spotlightRaw)
    : enrichedHeroRaw[0];

  const spotlightMovie = mapTmdbMovie(enrichedSpotlightRaw, { featured: true });
  spotlightMovie.curatedNote =
    spotlightMovie.tagline && spotlightMovie.tagline !== 'Selected for the MUBI discovery archive.'
      ? spotlightMovie.tagline
      : 'Featured from the international critical canon — selected for craft, atmosphere, and enduring resonance.';

  const trendingMovies = trendingRes.results
    .slice(0, 10)
    .map((raw) => mapTmdbMovie(raw, { trending: true }));

  const popularMovies = popularRes.results
    .slice(0, 10)
    .map((raw) => mapTmdbMovie(raw, { popular: true }));

  // Pick representative covers from fetched lists for collections
  const collections: CuratedCollection[] = COLLECTION_PRESETS.map((preset, idx) => {
    const coverSource =
      topRatedRes.results[idx] ?? trendingRes.results[idx] ?? popularRes.results[idx];
    const coverUrl = coverSource?.backdrop_path
      ? `${TMDB_IMAGE_BASE}/w1280${coverSource.backdrop_path}`
      : spotlightMovie.backdropUrl;

    return {
      id: preset.id,
      slug: preset.slug,
      title: preset.title,
      subtitle: preset.subtitle,
      curator: preset.curator,
      description: preset.description,
      accentColor: preset.accentColor,
      coverUrl,
      movieIds: [],
    };
  });

  // Deduplicate all fetched TMDB titles into a rich recommendation candidate pool
  const poolMap = new Map<number, Movie>();
  for (const m of heroMovies) poolMap.set(m.id, m);
  for (const raw of topRatedRes.results) {
    if (!poolMap.has(raw.id)) poolMap.set(raw.id, mapTmdbMovie(raw));
  }
  for (const m of trendingMovies) {
    if (!poolMap.has(m.id)) poolMap.set(m.id, m);
  }
  for (const m of popularMovies) {
    if (!poolMap.has(m.id)) poolMap.set(m.id, m);
  }

  return {
    source: 'tmdb',
    heroMovies,
    spotlightMovie,
    trendingMovies,
    popularMovies,
    catalogPool: Array.from(poolMap.values()),
    collections,
  };
}

export async function getTmdbMoviesList(
  creds: TmdbCredentials,
  options: MovieQueryOptions & { collectionId?: string; language?: string }
): Promise<{ source: 'tmdb'; movies: Movie[]; collection?: CuratedCollection }> {
  if (options.collectionId) {
    const preset = COLLECTION_PRESETS.find((p) => p.id === options.collectionId);
    if (preset) {
      const res = await tmdbFetch<TmdbListResponse>('/discover/movie', creds, {
        language: 'en-US',
        include_adult: 'false',
        page: '1',
        ...preset.discoverParams,
      });
      let movies = res.results.map((raw) => mapTmdbMovie(raw));
      if (options.search?.trim()) {
        const q = options.search.trim().toLowerCase();
        movies = movies.filter((m) => m.title.toLowerCase().includes(q));
      }
      if (options.genre && options.genre !== 'All') {
        movies = movies.filter((m) => m.genres.includes(options.genre as Genre));
      }
      return {
        source: 'tmdb',
        movies,
        collection: {
          id: preset.id,
          slug: preset.slug,
          title: preset.title,
          subtitle: preset.subtitle,
          curator: preset.curator,
          description: preset.description,
          accentColor: preset.accentColor,
          coverUrl: movies[0]?.backdropUrl ?? '',
          movieIds: movies.map((m) => m.id),
        },
      };
    }
  }

  let rawMovies: TmdbRawMovie[] = [];

  if (options.search && options.search.trim().length > 0) {
    const res = await tmdbFetch<TmdbListResponse>('/search/movie', creds, {
      query: options.search.trim(),
      language: 'en-US',
      include_adult: 'false',
      page: '1',
    });
    rawMovies = res.results;

    if (options.genre && options.genre !== 'All') {
      const targetGenre = options.genre;
      rawMovies = rawMovies.filter((raw) =>
        mapGenres(raw).includes(targetGenre)
      );
    }
  } else {
    const sortMap: Record<NonNullable<MovieQueryOptions['sortBy']>, string> = {
      featured: 'popularity.desc',
      rating: 'vote_average.desc',
      year: 'primary_release_date.desc',
      title: 'original_title.asc',
    };

    const params: Record<string, string> = {
      language: 'en-US',
      include_adult: 'false',
      page: '1',
      sort_by: sortMap[options.sortBy ?? 'featured'],
      'vote_count.gte': options.sortBy === 'rating' ? '400' : '80',
    };

    if (options.genre && options.genre !== 'All') {
      if (options.genre === 'Arthouse') {
        params.with_genres = '18';
        params['vote_average.gte'] = '7.6';
        params['vote_count.gte'] = '300';
      } else {
        const genreId = GENRE_TO_TMDB_ID[options.genre];
        if (genreId) {
          params.with_genres = String(genreId);
        }
      }
    }

    if (options.language) {
      const langCode = LANGUAGE_TO_CODE[options.language.toLowerCase()];
      if (langCode) {
        params.with_original_language = langCode;
        params['vote_count.gte'] = '30';
      }
    }

    const res = await tmdbFetch<TmdbListResponse>('/discover/movie', creds, params);
    rawMovies = res.results;
  }

  const movies = rawMovies.map((raw) => mapTmdbMovie(raw));
  return { source: 'tmdb', movies };
}

export async function getTmdbMovieDetail(
  creds: TmdbCredentials,
  id: number
): Promise<{ source: 'tmdb'; movie: Movie; related: Movie[] }> {
  const raw = await fetchMovieWithDetails(id, creds);
  const movie = mapTmdbMovie(raw, { featured: true });
  const related = (raw.recommendations?.results ?? [])
    .slice(0, 4)
    .map((item) => mapTmdbMovie(item));

  return { source: 'tmdb', movie, related };
}

interface TmdbRawPerson {
  id: number;
  name: string;
  known_for_department?: string;
  profile_path?: string | null;
  popularity?: number;
  biography?: string;
  birthday?: string | null;
  place_of_birth?: string | null;
  known_for?: TmdbRawMovie[];
  movie_credits?: {
    cast?: Array<TmdbRawMovie & { character?: string }>;
    crew?: Array<TmdbRawMovie & { job?: string; department?: string }>;
  };
}

interface TmdbPersonListResponse {
  results: TmdbRawPerson[];
}

const FEATURED_DIRECTORS: Array<{
  id: number;
  knownForTitles: string[];
  genres: Genre[];
  languages: string[];
}> = [
  { id: 525, knownForTitles: ['Oppenheimer', 'Inception', 'Interstellar'], genres: ['Sci-Fi', 'Thriller', 'Drama'], languages: ['English'] },
  { id: 137427, knownForTitles: ['Arrival', 'Blade Runner 2049', 'Dune'], genres: ['Sci-Fi', 'Mystery', 'Drama'], languages: ['English'] },
  { id: 21684, knownForTitles: ['Parasite', 'Memories of Murder'], genres: ['Thriller', 'Crime', 'Drama'], languages: ['Korean'] },
  { id: 12453, knownForTitles: ['In the Mood for Love', 'Chungking Express'], genres: ['Romance', 'Drama', 'Arthouse'], languages: ['Cantonese'] },
  { id: 10099, knownForTitles: ['Decision to Leave', 'Oldboy'], genres: ['Mystery', 'Thriller', 'Romance'], languages: ['Korean'] },
];

function mapPersonRole(department?: string): PersonRole {
  return department === 'Directing' ? 'Director' : 'Actor';
}

function mapTmdbPersonSummary(raw: TmdbRawPerson, forcedRole?: PersonRole): PersonSummary {
  const role = forcedRole ?? mapPersonRole(raw.known_for_department);
  const knownMovies = raw.known_for?.filter((k) => Boolean(k.title)) ?? [];
  const genresSet = new Set<Genre>();
  const langSet = new Set<string>();

  for (const m of knownMovies) {
    for (const g of mapGenres(m)) genresSet.add(g);
    const lc = m.original_language ?? 'en';
    langSet.add(LANGUAGE_LABELS[lc] ?? lc.toUpperCase());
  }

  return {
    id: raw.id,
    name: raw.name,
    role,
    knownForDepartment: raw.known_for_department ?? (role === 'Director' ? 'Directing' : 'Acting'),
    profileUrl: raw.profile_path
      ? `${TMDB_IMAGE_BASE}/w500${raw.profile_path}`
      : buildFallbackSvg(raw.name, 'poster'),
    popularity: Number((raw.popularity ?? 20).toFixed(1)),
    knownForTitles: knownMovies.slice(0, 3).map((m) => m.title),
    genres: Array.from(genresSet),
    languages: Array.from(langSet),
  };
}

function deduplicateMovies(movies: Movie[]): Movie[] {
  const seen = new Map<number, Movie>();
  for (const m of movies) {
    if (!seen.has(m.id)) seen.set(m.id, m);
  }
  return Array.from(seen.values());
}

export async function getTmdbPeopleList(
  creds: TmdbCredentials,
  options: { query?: string; role?: PersonRole | 'All' } = {}
): Promise<{ source: 'tmdb'; people: PersonSummary[] }> {
  const trimmed = options.query?.trim() ?? '';

  if (trimmed.length > 0) {
    const res = await tmdbFetch<TmdbPersonListResponse>('/search/person', creds, {
      query: trimmed,
      language: 'en-US',
      include_adult: 'false',
      page: '1',
    });

    let people = res.results
      .filter((p) => p.known_for_department === 'Acting' || p.known_for_department === 'Directing')
      .map((p) => mapTmdbPersonSummary(p));

    if (options.role && options.role !== 'All') {
      people = people.filter((p) => p.role === options.role);
    }

    return { source: 'tmdb', people: people.slice(0, 20) };
  }

  const [popularRes, directorProfiles] = await Promise.all([
    tmdbFetch<TmdbPersonListResponse>('/person/popular', creds, {
      language: 'en-US',
      page: '1',
    }).catch((): TmdbPersonListResponse => ({ results: [] })),
    Promise.all(
      FEATURED_DIRECTORS.map((meta) =>
        tmdbFetch<TmdbRawPerson>(`/person/${meta.id}`, creds, {
          language: 'en-US',
        })
          .then((raw) => ({ raw, meta }))
          .catch(() => null)
      )
    ),
  ]);

  const actors = popularRes.results
    .filter((p) => p.known_for_department === 'Acting')
    .map((p) => mapTmdbPersonSummary(p, 'Actor'));

  const directors: PersonSummary[] = directorProfiles
    .filter((d): d is { raw: TmdbRawPerson; meta: (typeof FEATURED_DIRECTORS)[number] } => Boolean(d))
    .map(({ raw, meta }) => ({
      ...mapTmdbPersonSummary(raw, 'Director'),
      knownForTitles: meta.knownForTitles,
      genres: meta.genres,
      languages: meta.languages,
    }));

  const mergedMap = new Map<number, PersonSummary>();
  for (const d of directors) mergedMap.set(d.id, d);
  for (const a of actors) {
    if (!mergedMap.has(a.id)) mergedMap.set(a.id, a);
  }

  let people = Array.from(mergedMap.values());
  if (options.role && options.role !== 'All') {
    people = people.filter((p) => p.role === options.role);
  }

  return { source: 'tmdb', people: people.slice(0, 24) };
}

export async function getTmdbPersonProfile(
  creds: TmdbCredentials,
  personId: number
): Promise<{ source: 'tmdb'; person: PersonProfile }> {
  const raw = await tmdbFetch<TmdbRawPerson>(`/person/${personId}`, creds, {
    language: 'en-US',
    append_to_response: 'movie_credits',
  });

  const role = mapPersonRole(raw.known_for_department);

  const directedRaw = (raw.movie_credits?.crew ?? [])
    .filter((item) => item.job === 'Director' && Boolean(item.title))
    .sort((a, b) => (b.release_date ?? '').localeCompare(a.release_date ?? ''));

  const actedRaw = (raw.movie_credits?.cast ?? [])
    .filter((item) => Boolean(item.title))
    .sort((a, b) => (b.vote_count ?? 0) - (a.vote_count ?? 0));

  const directedMovies = deduplicateMovies(
    directedRaw.map((m) => {
      const mapped = mapTmdbMovie(m);
      mapped.director = raw.name;
      mapped.directorId = raw.id;
      return mapped;
    })
  );

  const actedMovies = deduplicateMovies(actedRaw.map((m) => mapTmdbMovie(m)));

  const primaryList = role === 'Director' ? directedMovies : actedMovies;
  const secondaryList = role === 'Director' ? actedMovies : directedMovies;
  const combined = deduplicateMovies([...primaryList, ...secondaryList]);

  const popularMovies = [...primaryList]
    .sort((a, b) => b.voteCount * 0.01 + b.rating - (a.voteCount * 0.01 + a.rating))
    .slice(0, 8);

  const genreSet = new Set<Genre>();
  const langSet = new Set<string>();
  for (const m of combined.slice(0, 12)) {
    for (const g of m.genres) genreSet.add(g);
    langSet.add(m.language);
  }

  const person: PersonProfile = {
    id: raw.id,
    name: raw.name,
    role,
    knownForDepartment: raw.known_for_department ?? (role === 'Director' ? 'Directing' : 'Acting'),
    profileUrl: raw.profile_path
      ? `${TMDB_IMAGE_BASE}/w500${raw.profile_path}`
      : buildFallbackSvg(raw.name, 'poster'),
    popularity: Number((raw.popularity ?? 20).toFixed(1)),
    knownForTitles: popularMovies.slice(0, 3).map((m) => m.title),
    genres: Array.from(genreSet),
    languages: Array.from(langSet),
    biography:
      raw.biography?.trim() ||
      `${raw.name} is an acclaimed figure in international cinema known for ${
        role === 'Director' ? 'directing' : 'performing in'
      } ${popularMovies.slice(0, 2).map((m) => m.title).join(' and ') || 'notable works'}.`,
    birthday: raw.birthday ?? undefined,
    placeOfBirth: raw.place_of_birth ?? undefined,
    directedMovies,
    actedMovies,
    popularMovies: popularMovies.length > 0 ? popularMovies : combined.slice(0, 8),
  };

  return { source: 'tmdb', person };
}
