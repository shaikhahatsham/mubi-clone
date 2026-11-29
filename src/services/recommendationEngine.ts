import type { Genre, Movie } from '@/types/movie';
import type {
  CinemaStyle,
  ContinueWatchingEntry,
  DurationPreference,
  FeedbackEntry,
  Mood,
  MoodCollection,
  RecommendedMovie,
  UserPreferences,
  WatchedEntry,
} from '@/types/personalization';
import { MOOD_PROFILES, scoreMovieForMood } from '@/utils/moods';

export interface RecommendationInput {
  catalog: Movie[];
  preferences: UserPreferences;
  activeMood: Mood;
  watchlistMovies: Movie[];
  feedbackMap: Record<number, FeedbackEntry>;
  continueWatching: Record<number, ContinueWatchingEntry>;
  watchedHistory: WatchedEntry[];
}

export interface RecommendationBundle {
  recommendedForYou: RecommendedMovie[];
  becauseYouLiked: {
    anchorMovie: Movie | null;
    items: RecommendedMovie[];
  };
  matchingYourMood: RecommendedMovie[];
  discoverSomethingNew: RecommendedMovie[];
  hiddenGems: RecommendedMovie[];
  moodCollections: MoodCollection[];
}

export function getDurationBucket(minutes: number): DurationPreference {
  if (minutes < 100) return 'Short';
  if (minutes <= 130) return 'Medium';
  return 'Long';
}

function matchesCinemaStyle(movie: Movie, style: CinemaStyle): boolean {
  switch (style) {
    case 'World Cinema':
      return movie.language.toLowerCase() !== 'english';
    case 'Festival Laureates':
      return Boolean(movie.awards && movie.awards.length > 0) || movie.rating >= 7.7;
    case 'Independent & Arthouse':
      return movie.genres.includes('Arthouse') || (movie.rating >= 7.4 && movie.voteCount < 5000);
    case 'Contemporary Hits':
      return movie.releaseYear >= 2018 && movie.voteCount >= 1200;
    case 'Neo-Noir & Mystery':
      return (
        movie.genres.includes('Mystery') ||
        movie.genres.includes('Thriller') ||
        movie.genres.includes('Crime')
      );
    case 'Documentary & Non-Fiction':
      return movie.genres.includes('Documentary') || movie.genres.includes('History');
  }
}

export function generateRecommendations(input: RecommendationInput): RecommendationBundle {
  const {
    catalog,
    preferences,
    activeMood,
    watchlistMovies,
    feedbackMap,
    continueWatching,
    watchedHistory,
  } = input;

  // Deduplicate all known movies from catalog + user interactions
  const movieMap = new Map<number, Movie>();
  for (const m of catalog) movieMap.set(m.id, m);
  for (const m of watchlistMovies) {
    if (!movieMap.has(m.id)) movieMap.set(m.id, m);
  }
  for (const entry of Object.values(feedbackMap)) {
    if (!movieMap.has(entry.movie.id)) movieMap.set(entry.movie.id, entry.movie);
  }

  const allMovies = Array.from(movieMap.values());

  // Build affinity tables from behavior
  const likedGenreWeights = new Map<Genre, number>();
  const dislikedGenreWeights = new Map<Genre, number>();
  const likedDirectors = new Set<string>();
  const dislikedDirectors = new Set<string>();
  const likedLanguages = new Set<string>();

  const likedEntries = Object.values(feedbackMap)
    .filter((f) => f.rating === 'up')
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));

  const dislikedEntries = Object.values(feedbackMap).filter((f) => f.rating === 'down');
  const dislikedIds = new Set(dislikedEntries.map((d) => d.movie.id));
  const watchedIds = new Set(watchedHistory.map((w) => w.movie.id));
  const continueIds = new Set(Object.keys(continueWatching).map(Number));
  const watchlistIds = new Set(watchlistMovies.map((w) => w.id));

  for (const entry of likedEntries) {
    for (const g of entry.movie.genres) {
      likedGenreWeights.set(g, (likedGenreWeights.get(g) ?? 0) + 18);
    }
    if (entry.movie.director && entry.movie.director !== 'Featured Selection') {
      likedDirectors.add(entry.movie.director);
    }
    likedLanguages.add(entry.movie.language.toLowerCase());
  }

  for (const entry of dislikedEntries) {
    for (const g of entry.movie.genres) {
      dislikedGenreWeights.set(g, (dislikedGenreWeights.get(g) ?? 0) + 22);
    }
    if (entry.movie.director && entry.movie.director !== 'Featured Selection') {
      dislikedDirectors.add(entry.movie.director);
    }
  }

  // Watchlist, watched history, and active playback signal positive interest
  for (const movie of watchlistMovies) {
    for (const g of movie.genres) {
      likedGenreWeights.set(g, (likedGenreWeights.get(g) ?? 0) + 9);
    }
  }
  for (const entry of watchedHistory) {
    if (!dislikedIds.has(entry.movie.id)) {
      for (const g of entry.movie.genres) {
        likedGenreWeights.set(g, (likedGenreWeights.get(g) ?? 0) + 11);
      }
    }
  }
  for (const entry of Object.values(continueWatching)) {
    if (!dislikedIds.has(entry.movie.id)) {
      for (const g of entry.movie.genres) {
        likedGenreWeights.set(g, (likedGenreWeights.get(g) ?? 0) + 8);
      }
    }
  }

  const preferredLangsLower = preferences.preferredLanguages.map((l) => l.toLowerCase());

  const scoreCandidate = (movie: Movie): RecommendedMovie => {
    let score = 0;
    const reasons: string[] = [];

    // 1. Explicit favourite genres
    const matchedPrefGenres = movie.genres.filter((g) => preferences.favoriteGenres.includes(g));
    if (matchedPrefGenres.length > 0) {
      score += matchedPrefGenres.length * 24;
      reasons.push(`Matches ${matchedPrefGenres.slice(0, 2).join(' & ')}`);
    }

    // 2. Learned genre affinity from likes, watchlist, and watch history
    let behaviorGenreBoost = 0;
    for (const g of movie.genres) {
      behaviorGenreBoost += likedGenreWeights.get(g) ?? 0;
      behaviorGenreBoost -= dislikedGenreWeights.get(g) ?? 0;
    }
    score += behaviorGenreBoost;
    if (behaviorGenreBoost >= 18 && reasons.length < 2) {
      reasons.push('Aligned with your liked films');
    }

    // 3. Language preference + liked language bonus
    const movieLangLower = movie.language.toLowerCase();
    const matchesPreferredLang = preferredLangsLower.some(
      (lang) => movieLangLower.includes(lang) || lang.includes(movieLangLower)
    );
    if (matchesPreferredLang) {
      score += 22;
      reasons.push(`${movie.language} cinema`);
    } else if (likedLanguages.has(movieLangLower)) {
      score += 10;
    }

    // 4. Active mood & favourite moods
    const activeMoodScore = scoreMovieForMood(movie, activeMood);
    score += activeMoodScore * 0.9;
    if (activeMoodScore >= 24) {
      reasons.push(`Fits ${activeMood} mood`);
    }

    for (const mood of preferences.favoriteMoods) {
      if (mood !== activeMood) {
        score += scoreMovieForMood(movie, mood) * 0.25;
      }
    }

    // 5. Duration preference
    if (preferences.preferredDurations.length > 0) {
      const bucket = getDurationBucket(movie.runtimeMinutes);
      if (preferences.preferredDurations.includes(bucket)) {
        score += 14;
      }
    }

    // 6. Cinema styles
    for (const style of preferences.cinemaStyles) {
      if (matchesCinemaStyle(movie, style)) {
        score += 10;
      }
    }

    // 7. Director affinity / penalty
    if (likedDirectors.has(movie.director)) {
      score += 32;
      reasons.push(`Directed by ${movie.director}`);
    }
    if (dislikedDirectors.has(movie.director)) {
      score -= 48;
    }

    // 8. Slight penalty if already watched so fresh titles rise, while keeping watchlist relevant
    if (watchedIds.has(movie.id)) {
      score -= 18;
    }
    if (continueIds.has(movie.id)) {
      score -= 8;
    }
    if (watchlistIds.has(movie.id)) {
      score += 6;
    }

    // 9. Intrinsic film quality tie-breaker
    score += movie.rating * 2.2;

    if (reasons.length === 0) {
      reasons.push(`Rated ${movie.rating.toFixed(1)} · ${movie.genres[0] ?? 'Cinema'}`);
    }

    return {
      movie,
      score,
      reasons: reasons.slice(0, 2),
    };
  };

  // Filter out explicitly disliked films from all recommendation feeds
  const eligible = allMovies.filter((m) => !dislikedIds.has(m.id));
  const scoredAll = eligible.map(scoreCandidate).sort((a, b) => b.score - a.score);

  // A. Recommended For You
  const recommendedForYou = scoredAll.slice(0, 10);

  // B. Because You Liked...
  const anchorMovie =
    likedEntries[0]?.movie ??
    watchlistMovies[0] ??
    watchedHistory[0]?.movie ??
    null;

  let becauseYouLikedItems: RecommendedMovie[] = [];
  if (anchorMovie) {
    becauseYouLikedItems = eligible
      .filter((m) => m.id !== anchorMovie.id)
      .map((candidate) => {
        let simScore = 0;
        const reasons: string[] = [];

        const sharedGenres = candidate.genres.filter((g) => anchorMovie.genres.includes(g));
        if (sharedGenres.length > 0) {
          simScore += sharedGenres.length * 26;
          reasons.push(`Shares ${sharedGenres.slice(0, 2).join(' & ')}`);
        }

        if (
          candidate.director === anchorMovie.director &&
          candidate.director !== 'Featured Selection'
        ) {
          simScore += 36;
          reasons.push(`Same director (${candidate.director})`);
        }

        if (candidate.language.toLowerCase() === anchorMovie.language.toLowerCase()) {
          simScore += 14;
          if (reasons.length < 2) reasons.push(`${candidate.language} language`);
        }

        if (Math.abs(candidate.releaseYear - anchorMovie.releaseYear) <= 5) {
          simScore += 8;
        }

        // Apply negative feedback suppression for disliked genres/directors too
        for (const g of candidate.genres) {
          simScore -= dislikedGenreWeights.get(g) ?? 0;
        }
        if (dislikedDirectors.has(candidate.director)) {
          simScore -= 45;
        }

        simScore += candidate.rating * 1.6;

        return {
          movie: candidate,
          score: simScore,
          reasons:
            reasons.length > 0
              ? reasons.slice(0, 2)
              : [`Similar tone to ${anchorMovie.title}`],
        };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, 8);
  }

  // C. Movies Matching Your Mood
  const matchingYourMood = eligible
    .map((movie) => {
      let moodScore = scoreMovieForMood(movie, activeMood);
      if (
        preferredLangsLower.some((lang) => movie.language.toLowerCase().includes(lang))
      ) {
        moodScore += 10;
      }
      if (
        preferences.preferredDurations.length > 0 &&
        preferences.preferredDurations.includes(getDurationBucket(movie.runtimeMinutes))
      ) {
        moodScore += 8;
      }
      for (const g of movie.genres) {
        moodScore -= (dislikedGenreWeights.get(g) ?? 0) * 0.6;
      }

      return {
        movie,
        score: moodScore,
        reasons: [`${activeMood} · ${movie.genres.slice(0, 2).join(' · ')}`],
      };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 10);

  // D. Discover Something New (outside favorite genres & not watched/watchlisted)
  const discoverSomethingNew = eligible
    .filter((movie) => {
      const overlapsFavorite =
        preferences.favoriteGenres.length > 0 &&
        movie.genres.every((g) => preferences.favoriteGenres.includes(g));
      return (
        !overlapsFavorite &&
        !watchedIds.has(movie.id) &&
        !watchlistIds.has(movie.id) &&
        movie.rating >= 6.8
      );
    })
    .map((movie) => {
      let novelScore = movie.rating * 5 + scoreMovieForMood(movie, activeMood) * 0.4;
      for (const g of movie.genres) {
        novelScore -= dislikedGenreWeights.get(g) ?? 0;
      }
      return {
        movie,
        score: novelScore,
        reasons: [`Explore ${movie.genres[0] ?? 'New Cinema'} · ${movie.country}`],
      };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 8);

  // E. Hidden Gems (high critical score, lower mainstream vote volume or international cinema)
  const hiddenGems = eligible
    .filter((movie) => movie.rating >= 7.2 && (movie.voteCount < 4500 || movie.language !== 'English'))
    .map((movie) => {
      const obscurityBonus = Math.max(0, 5000 - movie.voteCount) / 250;
      const base = scoreCandidate(movie);
      return {
        movie,
        score: base.score + obscurityBonus + movie.rating * 3,
        reasons: [
          `Critically acclaimed (${movie.rating.toFixed(1)})`,
          `${movie.country} · ${movie.releaseYear}`,
        ],
      };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 8);

  // F. Dynamic Mood-Based Collections with real movie posters/backdrops
  const activeMoodProfile = MOOD_PROFILES[activeMood];
  const moodCollections: MoodCollection[] = activeMoodProfile.collections.map((preset) => {
    const matchingFilms = eligible
      .filter((m) => m.genres.some((g) => preset.genreFocus.includes(g)))
      .sort((a, b) => scoreMovieForMood(b, activeMood) - scoreMovieForMood(a, activeMood));

    const fallbackFilms =
      matchingFilms.length >= 3
        ? matchingFilms
        : matchingYourMood.map((item) => item.movie);

    return {
      id: `mood-${activeMood.toLowerCase()}-${preset.idSuffix}`,
      mood: activeMood,
      title: preset.title,
      subtitle: preset.subtitle,
      description: preset.description,
      accentColor: activeMoodProfile.accentColor,
      movies: fallbackFilms.slice(0, 5),
    };
  });

  return {
    recommendedForYou,
    becauseYouLiked: {
      anchorMovie,
      items: becauseYouLikedItems,
    },
    matchingYourMood,
    discoverSomethingNew,
    hiddenGems,
    moodCollections,
  };
}
