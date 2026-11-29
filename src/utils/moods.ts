import type { Genre, Movie } from '@/types/movie';
import type { Mood } from '@/types/personalization';

export interface MoodProfile {
  mood: Mood;
  label: string;
  tagline: string;
  accentColor: string;
  gradientClass: string;
  genres: Genre[];
  keywords: string[];
  collections: Array<{
    idSuffix: string;
    title: string;
    subtitle: string;
    description: string;
    genreFocus: Genre[];
  }>;
}

export const ALL_MOODS: Mood[] = [
  'Thoughtful',
  'Romantic',
  'Suspenseful',
  'Happy',
  'Sad',
  'Adventurous',
  'Relaxed',
  'Inspirational',
];

export const AVAILABLE_LANGUAGES: string[] = [
  'English',
  'Hindi',
  'French',
  'Korean',
  'Japanese',
  'Spanish',
  'Italian',
  'German',
  'Cantonese',
  'Chinese',
];

export const MOOD_PROFILES: Record<Mood, MoodProfile> = {
  Thoughtful: {
    mood: 'Thoughtful',
    label: 'Thoughtful',
    tagline: 'Meditative cinema, lingering questions, and luminous craft.',
    accentColor: '#d4b475',
    gradientClass: 'from-amber-950/45 via-cinema-charcoal to-cinema-black',
    genres: ['Arthouse', 'Drama', 'Sci-Fi', 'Documentary'],
    keywords: ['memory', 'time', 'silence', 'life', 'identity', 'language', 'art', 'future'],
    collections: [
      {
        idSuffix: 'contemplative',
        title: 'Contemplative & Poetic Cinema',
        subtitle: 'Slow Cinema · Philosophical',
        description: 'Films that invite stillness, reflection, and quiet emotional resonance.',
        genreFocus: ['Arthouse', 'Drama'],
      },
      {
        idSuffix: 'ideas',
        title: 'Mindscapes & Human Inquiry',
        subtitle: 'Speculative · Essays',
        description: 'Works exploring memory, perception, and the architecture of human connection.',
        genreFocus: ['Sci-Fi', 'Documentary', 'Mystery'],
      },
    ],
  },
  Romantic: {
    mood: 'Romantic',
    label: 'Romantic',
    tagline: 'Unspoken glances, longing, and tender intimacy.',
    accentColor: '#e07a96',
    gradientClass: 'from-rose-950/45 via-cinema-charcoal to-cinema-black',
    genres: ['Romance', 'Drama', 'Arthouse'],
    keywords: ['love', 'heart', 'portrait', 'reunite', 'destiny', 'yearning', 'couple', 'bond'],
    collections: [
      {
        idSuffix: 'longing',
        title: 'Letters of Longing & Desire',
        subtitle: 'Intimate Romance · World Cinema',
        description: 'Stories of devotion, memory, and encounters that reshape a lifetime.',
        genreFocus: ['Romance', 'Arthouse'],
      },
      {
        idSuffix: 'duets',
        title: 'Twilight Encounters',
        subtitle: 'Poetic Drama · Connection',
        description: 'Tender portraits of closeness across continents, eras, and unspoken words.',
        genreFocus: ['Romance', 'Drama'],
      },
    ],
  },
  Suspenseful: {
    mood: 'Suspenseful',
    label: 'Suspenseful',
    tagline: 'Taut moral labyrinths, shadows, and relentless tension.',
    accentColor: '#5ca4a9',
    gradientClass: 'from-cyan-950/45 via-cinema-charcoal to-cinema-black',
    genres: ['Thriller', 'Mystery', 'Crime', 'Horror'],
    keywords: ['murder', 'investigat', 'secret', 'suspicion', 'dead', 'truth', 'dark', 'trap'],
    collections: [
      {
        idSuffix: 'labyrinths',
        title: 'Moral Labyrinths & Neo-Noir',
        subtitle: 'Thriller · Mystery · Crime',
        description: 'Precision framing and gripping suspense where every clue deepens the intrigue.',
        genreFocus: ['Thriller', 'Mystery', 'Crime'],
      },
      {
        idSuffix: 'edge',
        title: 'After Midnight: Pure Tension',
        subtitle: 'Psychological · Suspense',
        description: 'High-stakes nocturnal cinema designed to keep your pulse racing.',
        genreFocus: ['Thriller', 'Horror'],
      },
    ],
  },
  Happy: {
    mood: 'Happy',
    label: 'Happy',
    tagline: 'Radiant storytelling, warmth, wit, and vibrant imagination.',
    accentColor: '#f0b86e',
    gradientClass: 'from-yellow-950/40 via-cinema-charcoal to-cinema-black',
    genres: ['Comedy', 'Animation', 'Adventure', 'Fantasy'],
    keywords: ['joy', 'friend', 'magic', 'bright', 'spirit', 'wonder', 'laugh', 'music'],
    collections: [
      {
        idSuffix: 'radiant',
        title: 'Radiant Worlds & Wonder',
        subtitle: 'Uplifting · Animation · Comedy',
        description: 'Luminous films brimming with playfulness, warmth, and visual invention.',
        genreFocus: ['Comedy', 'Animation'],
      },
      {
        idSuffix: 'escapes',
        title: 'Golden Hour Escapades',
        subtitle: 'Adventure · Fantasy',
        description: 'Spirited journeys celebrating friendship, discovery, and creative joy.',
        genreFocus: ['Adventure', 'Fantasy'],
      },
    ],
  },
  Sad: {
    mood: 'Sad',
    label: 'Sad',
    tagline: 'Bittersweet elegies, catharsis, and deeply human truths.',
    accentColor: '#6ba4ff',
    gradientClass: 'from-indigo-950/45 via-cinema-charcoal to-cinema-black',
    genres: ['Drama', 'Romance', 'History', 'Arthouse'],
    keywords: ['grief', 'loss', 'melancholy', 'lost', 'father', 'goodbye', 'struggle', 'fading'],
    collections: [
      {
        idSuffix: 'elegies',
        title: 'Elegies & Quiet Catharsis',
        subtitle: 'Emotional Drama · Memory',
        description: 'Deeply moving stories of loss, resilience, and what remains behind.',
        genreFocus: ['Drama', 'Arthouse'],
      },
      {
        idSuffix: 'bittersweet',
        title: 'Blue Hour Reflections',
        subtitle: 'Bittersweet · Intimate',
        description: 'Heartfelt cinema bathed in twilight, empathy, and emotional honesty.',
        genreFocus: ['Drama', 'Romance', 'History'],
      },
    ],
  },
  Adventurous: {
    mood: 'Adventurous',
    label: 'Adventurous',
    tagline: 'Bold horizons, mythic quests, and uncharted frontiers.',
    accentColor: '#e88b3a',
    gradientClass: 'from-orange-950/45 via-cinema-charcoal to-cinema-black',
    genres: ['Adventure', 'Action', 'Sci-Fi', 'Fantasy'],
    keywords: ['journey', 'world', 'odyssey', 'quest', 'space', 'voyage', 'escape', 'fight'],
    collections: [
      {
        idSuffix: 'frontiers',
        title: 'Beyond Known Horizons',
        subtitle: 'Epic · Sci-Fi · Adventure',
        description: 'Grand-scale voyages across oceans, eras, and speculative frontiers.',
        genreFocus: ['Adventure', 'Sci-Fi'],
      },
      {
        idSuffix: 'kinetic',
        title: 'Mythic Quests & Kinetic Scale',
        subtitle: 'Action · Fantasy',
        description: 'Bold visual spectacles propelled by daring journeys and survival.',
        genreFocus: ['Action', 'Fantasy'],
      },
    ],
  },
  Relaxed: {
    mood: 'Relaxed',
    label: 'Relaxed',
    tagline: 'Gentle pacing, sensory beauty, and unhurried immersion.',
    accentColor: '#7fb3d5',
    gradientClass: 'from-sky-950/40 via-cinema-charcoal to-cinema-black',
    genres: ['Animation', 'Documentary', 'Comedy', 'Romance'],
    keywords: ['holiday', 'train', 'sea', 'island', 'stage', 'quiet', 'summer', 'nature'],
    collections: [
      {
        idSuffix: 'unhurried',
        title: 'Unhurried Drift & Atmospheric Calm',
        subtitle: 'Gentle Pacing · Sensory',
        description: 'Soothing, visually absorbing works made for a slow evening screening.',
        genreFocus: ['Animation', 'Documentary'],
      },
      {
        idSuffix: 'breeze',
        title: 'Coastal Air & Easy Company',
        subtitle: 'Warmth · Light Drama',
        description: 'Effortless cinema filled with scenic landscapes and human grace.',
        genreFocus: ['Romance', 'Comedy', 'Drama'],
      },
    ],
  },
  Inspirational: {
    mood: 'Inspirational',
    label: 'Inspirational',
    tagline: 'Triumph of spirit, conviction, and transformative art.',
    accentColor: '#93c47d',
    gradientClass: 'from-emerald-950/40 via-cinema-charcoal to-cinema-black',
    genres: ['Documentary', 'History', 'Drama', 'Animation'],
    keywords: ['hope', 'truth', 'artist', 'dream', 'courage', 'voice', 'spirit', 'triumph'],
    collections: [
      {
        idSuffix: 'visionaries',
        title: 'Voices of Conviction',
        subtitle: 'History · Documentary · Drama',
        description: 'Stories of perseverance, artistic breakthroughs, and moral clarity.',
        genreFocus: ['Documentary', 'History', 'Drama'],
      },
      {
        idSuffix: 'rise',
        title: 'Luminous Resilience',
        subtitle: 'Transformative Cinema',
        description: 'Uplifting works celebrating courage, craft, and human transformation.',
        genreFocus: ['Drama', 'Animation'],
      },
    ],
  },
};

export function scoreMovieForMood(movie: Movie, mood: Mood): number {
  const profile = MOOD_PROFILES[mood];
  let score = 0;

  for (const genre of movie.genres) {
    const idx = profile.genres.indexOf(genre);
    if (idx !== -1) {
      score += 24 - idx * 4;
    }
  }

  const text = `${movie.title} ${movie.tagline} ${movie.overview} ${movie.curatedNote ?? ''}`.toLowerCase();
  for (const keyword of profile.keywords) {
    if (text.includes(keyword)) {
      score += 6;
    }
  }

  // Slight quality bonus so better-crafted films surface first
  score += movie.rating * 1.2;
  return score;
}
