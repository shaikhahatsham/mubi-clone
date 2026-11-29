import type { Genre, Movie } from './movie';

export type Mood =
  | 'Thoughtful'
  | 'Romantic'
  | 'Suspenseful'
  | 'Happy'
  | 'Sad'
  | 'Adventurous'
  | 'Relaxed'
  | 'Inspirational';

export type DurationPreference = 'Short' | 'Medium' | 'Long';

export type CinemaStyle =
  | 'World Cinema'
  | 'Festival Laureates'
  | 'Independent & Arthouse'
  | 'Contemporary Hits'
  | 'Neo-Noir & Mystery'
  | 'Documentary & Non-Fiction';

export type FeedbackRating = 'up' | 'down';

export interface UserPreferences {
  favoriteGenres: Genre[];
  preferredLanguages: string[];
  favoriteMoods: Mood[];
  preferredDurations: DurationPreference[];
  cinemaStyles: CinemaStyle[];
  onboardingCompleted: boolean;
  updatedAt: string;
}

export interface FeedbackEntry {
  movie: Movie;
  rating: FeedbackRating;
  updatedAt: string;
}

export interface ContinueWatchingEntry {
  movie: Movie;
  currentTimeSeconds: number;
  durationSeconds: number;
  progressPercent: number;
  updatedAt: string;
}

export interface WatchedEntry {
  movie: Movie;
  completedAt: string;
}

export interface RecommendedMovie {
  movie: Movie;
  score: number;
  reasons: string[];
}

export interface MoodCollection {
  id: string;
  mood: Mood;
  title: string;
  subtitle: string;
  description: string;
  accentColor: string;
  movies: Movie[];
}
