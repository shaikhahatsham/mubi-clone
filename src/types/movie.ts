export type Genre =
  | 'Drama'
  | 'Sci-Fi'
  | 'Thriller'
  | 'Arthouse'
  | 'Romance'
  | 'Mystery'
  | 'Documentary'
  | 'Crime'
  | 'Animation'
  | 'Horror'
  | 'Action'
  | 'Adventure'
  | 'Comedy'
  | 'Fantasy'
  | 'History';

export interface CastMember {
  id?: number;
  name: string;
  role: string;
  profileUrl?: string;
}

export interface Movie {
  id: number;
  slug: string;
  title: string;
  originalTitle?: string;
  tagline: string;
  overview: string;
  director: string;
  directorId?: number;
  country: string;
  language: string;
  releaseDate: string;
  releaseYear: number;
  runtimeMinutes: number;
  rating: number;
  voteCount: number;
  genres: Genre[];
  posterUrl: string;
  backdropUrl: string;
  trailerYoutubeId?: string;
  featured?: boolean;
  trending?: boolean;
  popular?: boolean;
  curatedNote?: string;
  cast: CastMember[];
  awards?: string[];
}

export interface CuratedCollection {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  curator: string;
  description: string;
  accentColor: string;
  coverUrl: string;
  movieIds: number[];
}

export interface MovieQueryOptions {
  genre?: Genre | 'All';
  search?: string;
  sortBy?: 'featured' | 'rating' | 'year' | 'title';
}
