import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { Movie } from '@/types/movie';
import type {
  ContinueWatchingEntry,
  FeedbackEntry,
  FeedbackRating,
  Mood,
  UserPreferences,
  WatchedEntry,
} from '@/types/personalization';

const STORAGE_KEY_PREFIX = 'mubi_next_profile_v1';
const ACTIVE_USER_KEY = 'mubi_next_active_user_v1';

interface StoredPersonalizationProfile {
  userId: string;
  preferences: UserPreferences;
  activeMood: Mood;
  feedbackMap: Record<number, FeedbackEntry>;
  continueWatching: Record<number, ContinueWatchingEntry>;
  watchedHistory: WatchedEntry[];
}

interface PersonalizationContextValue {
  userId: string;
  preferences: UserPreferences;
  activeMood: Mood;
  feedbackMap: Record<number, FeedbackEntry>;
  continueWatchingList: ContinueWatchingEntry[];
  continueWatchingMap: Record<number, ContinueWatchingEntry>;
  watchedHistory: WatchedEntry[];
  onboardingOpen: boolean;
  openOnboarding: () => void;
  closeOnboarding: () => void;
  savePreferences: (next: Omit<UserPreferences, 'onboardingCompleted' | 'updatedAt'>) => void;
  dismissOnboarding: () => void;
  setActiveMood: (mood: Mood) => void;
  setFeedback: (movie: Movie, rating: FeedbackRating) => FeedbackRating | null;
  getFeedback: (movieId: number) => FeedbackRating | null;
  updatePlaybackProgress: (movie: Movie, currentTimeSeconds: number, durationSeconds: number) => void;
  markAsCompleted: (movie: Movie) => void;
  removeFromContinueWatching: (movieId: number) => void;
  getPlaybackProgress: (movieId: number) => ContinueWatchingEntry | null;
}

const DEFAULT_PREFERENCES: UserPreferences = {
  favoriteGenres: ['Drama', 'Thriller', 'Arthouse'],
  preferredLanguages: ['English'],
  favoriteMoods: ['Thoughtful', 'Suspenseful'],
  preferredDurations: ['Medium'],
  cinemaStyles: ['World Cinema', 'Festival Laureates'],
  onboardingCompleted: false,
  updatedAt: new Date().toISOString(),
};

const PersonalizationContext = createContext<PersonalizationContextValue | undefined>(undefined);

function getActiveUserId(): string {
  try {
    const existing = window.localStorage.getItem(ACTIVE_USER_KEY);
    if (existing && existing.trim().length > 0) return existing;
    const generated = 'guest_local';
    window.localStorage.setItem(ACTIVE_USER_KEY, generated);
    return generated;
  } catch {
    return 'guest_local';
  }
}

function getProfileStorageKey(userId: string): string {
  return `${STORAGE_KEY_PREFIX}:${userId}`;
}

function createInitialProfile(userId: string): StoredPersonalizationProfile {
  return {
    userId,
    preferences: DEFAULT_PREFERENCES,
    activeMood: 'Thoughtful',
    feedbackMap: {},
    continueWatching: {},
    watchedHistory: [],
  };
}

function readStoredProfile(userId: string): StoredPersonalizationProfile {
  try {
    const raw = window.localStorage.getItem(getProfileStorageKey(userId));
    if (!raw) return createInitialProfile(userId);
    const parsed = JSON.parse(raw) as Partial<StoredPersonalizationProfile>;
    return {
      userId,
      preferences: {
        ...DEFAULT_PREFERENCES,
        ...(parsed.preferences ?? {}),
      },
      activeMood: parsed.activeMood ?? parsed.preferences?.favoriteMoods?.[0] ?? 'Thoughtful',
      feedbackMap: parsed.feedbackMap && typeof parsed.feedbackMap === 'object' ? parsed.feedbackMap : {},
      continueWatching:
        parsed.continueWatching && typeof parsed.continueWatching === 'object'
          ? parsed.continueWatching
          : {},
      watchedHistory: Array.isArray(parsed.watchedHistory) ? parsed.watchedHistory : [],
    };
  } catch {
    return createInitialProfile(userId);
  }
}

export function PersonalizationProvider({ children }: { children: ReactNode }) {
  const [userId] = useState<string>(() => getActiveUserId());
  const [profile, setProfile] = useState<StoredPersonalizationProfile>(() =>
    readStoredProfile(userId)
  );
  const [onboardingOpen, setOnboardingOpen] = useState<boolean>(
    () => !readStoredProfile(userId).preferences.onboardingCompleted
  );

  useEffect(() => {
    try {
      window.localStorage.setItem(getProfileStorageKey(userId), JSON.stringify(profile));
    } catch {
      // Ignore storage quota or private browsing errors gracefully
    }
  }, [profile, userId]);

  const openOnboarding = useCallback(() => setOnboardingOpen(true), []);
  const closeOnboarding = useCallback(() => setOnboardingOpen(false), []);

  const dismissOnboarding = useCallback(() => {
    setProfile((prev) => ({
      ...prev,
      preferences: {
        ...prev.preferences,
        onboardingCompleted: true,
        updatedAt: new Date().toISOString(),
      },
    }));
    setOnboardingOpen(false);
  }, []);

  const savePreferences = useCallback(
    (next: Omit<UserPreferences, 'onboardingCompleted' | 'updatedAt'>) => {
      setProfile((prev) => ({
        ...prev,
        preferences: {
          ...next,
          onboardingCompleted: true,
          updatedAt: new Date().toISOString(),
        },
        activeMood: next.favoriteMoods[0] ?? prev.activeMood,
      }));
      setOnboardingOpen(false);
    },
    []
  );

  const setActiveMood = useCallback((mood: Mood) => {
    setProfile((prev) => ({
      ...prev,
      activeMood: mood,
    }));
  }, []);

  const setFeedback = useCallback(
    (movie: Movie, rating: FeedbackRating): FeedbackRating | null => {
      let nextState: FeedbackRating | null = rating;
      setProfile((prev) => {
        const existing = prev.feedbackMap[movie.id];
        const nextMap = { ...prev.feedbackMap };

        if (existing?.rating === rating) {
          delete nextMap[movie.id];
          nextState = null;
        } else {
          nextMap[movie.id] = {
            movie,
            rating,
            updatedAt: new Date().toISOString(),
          };
          nextState = rating;
        }

        return {
          ...prev,
          feedbackMap: nextMap,
        };
      });
      return nextState;
    },
    []
  );

  const getFeedback = useCallback(
    (movieId: number): FeedbackRating | null => {
      return profile.feedbackMap[movieId]?.rating ?? null;
    },
    [profile.feedbackMap]
  );

  const markAsCompleted = useCallback((movie: Movie) => {
    setProfile((prev) => {
      const nextContinue = { ...prev.continueWatching };
      delete nextContinue[movie.id];

      const filteredHistory = prev.watchedHistory.filter((item) => item.movie.id !== movie.id);
      const nextHistory: WatchedEntry[] = [
        { movie, completedAt: new Date().toISOString() },
        ...filteredHistory,
      ].slice(0, 40);

      return {
        ...prev,
        continueWatching: nextContinue,
        watchedHistory: nextHistory,
      };
    });
  }, []);

  const updatePlaybackProgress = useCallback(
    (movie: Movie, currentTimeSeconds: number, durationSeconds: number) => {
      if (!Number.isFinite(currentTimeSeconds) || currentTimeSeconds < 2) return;
      const safeDuration = Math.max(durationSeconds, 60);
      const clampedTime = Math.min(Math.max(0, currentTimeSeconds), safeDuration);
      const progressPercent = Math.min(100, Math.round((clampedTime / safeDuration) * 100));

      if (progressPercent >= 95) {
        markAsCompleted(movie);
        return;
      }

      setProfile((prev) => ({
        ...prev,
        continueWatching: {
          ...prev.continueWatching,
          [movie.id]: {
            movie,
            currentTimeSeconds: Math.round(clampedTime),
            durationSeconds: Math.round(safeDuration),
            progressPercent,
            updatedAt: new Date().toISOString(),
          },
        },
      }));
    },
    [markAsCompleted]
  );

  const removeFromContinueWatching = useCallback((movieId: number) => {
    setProfile((prev) => {
      const nextContinue = { ...prev.continueWatching };
      delete nextContinue[movieId];
      return {
        ...prev,
        continueWatching: nextContinue,
      };
    });
  }, []);

  const getPlaybackProgress = useCallback(
    (movieId: number): ContinueWatchingEntry | null => {
      return profile.continueWatching[movieId] ?? null;
    },
    [profile.continueWatching]
  );

  const continueWatchingList = useMemo(
    () =>
      Object.values(profile.continueWatching).sort((a, b) =>
        b.updatedAt.localeCompare(a.updatedAt)
      ),
    [profile.continueWatching]
  );

  const value = useMemo<PersonalizationContextValue>(
    () => ({
      userId,
      preferences: profile.preferences,
      activeMood: profile.activeMood,
      feedbackMap: profile.feedbackMap,
      continueWatchingList,
      continueWatchingMap: profile.continueWatching,
      watchedHistory: profile.watchedHistory,
      onboardingOpen,
      openOnboarding,
      closeOnboarding,
      savePreferences,
      dismissOnboarding,
      setActiveMood,
      setFeedback,
      getFeedback,
      updatePlaybackProgress,
      markAsCompleted,
      removeFromContinueWatching,
      getPlaybackProgress,
    }),
    [
      userId,
      profile,
      continueWatchingList,
      onboardingOpen,
      openOnboarding,
      closeOnboarding,
      savePreferences,
      dismissOnboarding,
      setActiveMood,
      setFeedback,
      getFeedback,
      updatePlaybackProgress,
      markAsCompleted,
      removeFromContinueWatching,
      getPlaybackProgress,
    ]
  );

  return (
    <PersonalizationContext.Provider value={value}>{children}</PersonalizationContext.Provider>
  );
}

export function usePersonalization(): PersonalizationContextValue {
  const ctx = useContext(PersonalizationContext);
  if (!ctx) {
    throw new Error('usePersonalization must be used within a PersonalizationProvider');
  }
  return ctx;
}
