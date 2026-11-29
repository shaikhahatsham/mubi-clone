import { MOCK_PEOPLE_PROFILES, MOCK_PEOPLE_SUMMARIES } from '@/data/mockPeople';
import type { Genre, Movie } from '@/types/movie';
import type { ContinueWatchingEntry, FeedbackEntry, UserPreferences, WatchedEntry } from '@/types/personalization';
import type { PersonProfile, PersonRole, PersonSummary, RecommendedPerson } from '@/types/person';

const API_BASE = import.meta.env.VITE_API_PROXY_URL?.trim() || '/api/tmdb';
const FORCE_MOCK = import.meta.env.VITE_USE_MOCK_DATA === 'true';

export async function getPeopleCatalog(options: {
  query?: string;
  role?: PersonRole | 'All';
} = {}): Promise<{ people: PersonSummary[]; source: 'tmdb' | 'mock' }> {
  if (!FORCE_MOCK) {
    try {
      const params = new URLSearchParams();
      if (options.query?.trim()) params.set('q', options.query.trim());
      if (options.role && options.role !== 'All') params.set('role', options.role);

      const response = await fetch(`${API_BASE}/people?${params.toString()}`, {
        headers: { Accept: 'application/json' },
      });

      if (response.ok) {
        const data = (await response.json()) as { source: 'tmdb'; people: PersonSummary[] };
        return { people: data.people, source: 'tmdb' };
      }
    } catch {
      // Fall back gracefully to curated mock talent catalog
    }
  }

  let results = [...MOCK_PEOPLE_SUMMARIES];
  if (options.role && options.role !== 'All') {
    results = results.filter((p) => p.role === options.role);
  }
  if (options.query?.trim()) {
    const q = options.query.trim().toLowerCase();
    results = results.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.role.toLowerCase().includes(q) ||
        p.knownForTitles.some((t) => t.toLowerCase().includes(q))
    );
  }

  return { people: results, source: 'mock' };
}

export async function getPersonProfileById(id: number): Promise<{
  person: PersonProfile | null;
  source: 'tmdb' | 'mock';
}> {
  if (!FORCE_MOCK) {
    try {
      const response = await fetch(`${API_BASE}/person?id=${id}`, {
        headers: { Accept: 'application/json' },
      });

      if (response.ok) {
        const data = (await response.json()) as { source: 'tmdb'; person: PersonProfile };
        return { person: data.person, source: 'tmdb' };
      }
    } catch {
      // Fall back to mock profiles
    }
  }

  const found = MOCK_PEOPLE_PROFILES.find((p) => p.id === id) ?? null;
  return { person: found, source: 'mock' };
}

export interface RecommendPeopleInput {
  peoplePool: PersonSummary[];
  preferences: UserPreferences;
  watchlistMovies: Movie[];
  feedbackMap: Record<number, FeedbackEntry>;
  continueWatching: Record<number, ContinueWatchingEntry>;
  watchedHistory: WatchedEntry[];
}

export function recommendPeople(input: RecommendPeopleInput): RecommendedPerson[] {
  const {
    peoplePool,
    preferences,
    watchlistMovies,
    feedbackMap,
    continueWatching,
    watchedHistory,
  } = input;

  const candidateMap = new Map<number, PersonSummary>();
  for (const p of peoplePool) {
    candidateMap.set(p.id, p);
  }

  const positiveMovies: Array<{ movie: Movie; weight: number; label: string }> = [];
  const dislikedMovies: Movie[] = [];

  for (const entry of Object.values(feedbackMap)) {
    if (entry.rating === 'up') {
      positiveMovies.push({ movie: entry.movie, weight: 40, label: `Liked ${entry.movie.title}` });
    } else {
      dislikedMovies.push(entry.movie);
    }
  }
  for (const m of watchlistMovies) {
    positiveMovies.push({ movie: m, weight: 20, label: `Watchlisted ${m.title}` });
  }
  for (const entry of watchedHistory) {
    positiveMovies.push({ movie: entry.movie, weight: 26, label: `Watched ${entry.movie.title}` });
  }
  for (const entry of Object.values(continueWatching)) {
    positiveMovies.push({ movie: entry.movie, weight: 16, label: `Watching ${entry.movie.title}` });
  }

  // Also promote directors & principal cast found inside positive movies if they have IDs
  for (const { movie } of positiveMovies) {
    if (movie.directorId && movie.director && !candidateMap.has(movie.directorId)) {
      candidateMap.set(movie.directorId, {
        id: movie.directorId,
        name: movie.director,
        role: 'Director',
        knownForDepartment: 'Directing',
        profileUrl: movie.posterUrl,
        popularity: 75,
        knownForTitles: [movie.title],
        genres: movie.genres,
        languages: [movie.language],
      });
    }
    for (const member of movie.cast.slice(0, 3)) {
      if (member.id && !candidateMap.has(member.id)) {
        candidateMap.set(member.id, {
          id: member.id,
          name: member.name,
          role: 'Actor',
          knownForDepartment: 'Acting',
          profileUrl: member.profileUrl ?? movie.posterUrl,
          popularity: 70,
          knownForTitles: [movie.title],
          genres: movie.genres,
          languages: [movie.language],
        });
      }
    }
  }

  const preferredLangsLower = preferences.preferredLanguages.map((l) => l.toLowerCase());

  const scored: RecommendedPerson[] = [];

  for (const person of candidateMap.values()) {
    let score = 0;
    let reason = '';

    // 1. Direct match with liked/watched/watchlisted movies
    for (const { movie, weight, label } of positiveMovies) {
      const isDirector =
        person.id === movie.directorId ||
        movie.director.toLowerCase() === person.name.toLowerCase();
      const isCast = movie.cast.some(
        (c) => c.id === person.id || c.name.toLowerCase() === person.name.toLowerCase()
      );
      if (isDirector || isCast) {
        score += weight;
        if (!reason) reason = label;
      }
    }

    // 2. Suppress talent associated with disliked films
    for (const movie of dislikedMovies) {
      const isDirector =
        person.id === movie.directorId ||
        movie.director.toLowerCase() === person.name.toLowerCase();
      const isCast = movie.cast.some(
        (c) => c.id === person.id || c.name.toLowerCase() === person.name.toLowerCase()
      );
      if (isDirector || isCast) {
        score -= 80;
      }
    }

    // 3. Genre preference alignment
    const matchedGenres = person.genres.filter((g: Genre) =>
      preferences.favoriteGenres.includes(g)
    );
    if (matchedGenres.length > 0) {
      score += matchedGenres.length * 16;
      if (!reason) {
        reason = `${matchedGenres.slice(0, 2).join(' & ')} · ${person.role}`;
      }
    }

    // 4. Language alignment
    const matchesLang = person.languages.some((lang) =>
      preferredLangsLower.includes(lang.toLowerCase())
    );
    if (matchesLang) {
      score += 14;
    }

    // 5. Popularity tie-breaker
    score += Math.min(20, person.popularity * 0.15);

    if (!reason) {
      reason = person.knownForTitles[0]
        ? `Known for ${person.knownForTitles[0]}`
        : `${person.role} · World Cinema`;
    }

    scored.push({ person, score, reason });
  }

  return scored.sort((a, b) => b.score - a.score);
}
