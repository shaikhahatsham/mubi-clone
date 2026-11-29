import type { Genre, Movie } from './movie.js';

export type PersonRole = 'Director' | 'Actor';

export interface PersonSummary {
  id: number;
  name: string;
  role: PersonRole;
  knownForDepartment: string;
  profileUrl: string;
  popularity: number;
  knownForTitles: string[];
  genres: Genre[];
  languages: string[];
}

export interface PersonProfile extends PersonSummary {
  biography: string;
  birthday?: string;
  placeOfBirth?: string;
  directedMovies: Movie[];
  actedMovies: Movie[];
  popularMovies: Movie[];
}

export interface RecommendedPerson {
  person: PersonSummary;
  score: number;
  reason: string;
}
