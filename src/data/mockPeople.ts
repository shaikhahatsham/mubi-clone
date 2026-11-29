import { MOCK_MOVIES } from '@/data/mockMovies';
import type { PersonProfile, PersonSummary } from '@/types/person';
import { createPosterDataUrl } from '@/utils/cinemaArt';

function createPortraitUrl(name: string, role: string, palette: [string, string, string]): string {
  return createPosterDataUrl({
    title: name,
    subtitle: role,
    palette,
    motif: 'aperture',
  });
}

interface RawMockPerson {
  id: number;
  name: string;
  role: 'Director' | 'Actor';
  knownForDepartment: string;
  birthday: string;
  placeOfBirth: string;
  biography: string;
  popularity: number;
  palette: [string, string, string];
}

const RAW_MOCK_PEOPLE: RawMockPerson[] = [
  {
    id: 9001,
    name: 'Wong Kar-wai',
    role: 'Director',
    knownForDepartment: 'Directing',
    birthday: '1958-07-17',
    placeOfBirth: 'Shanghai, China',
    biography:
      'Hong Kong auteur celebrated for nonlinear storytelling, saturated color palettes, and lyrical portraits of urban longing and memory.',
    popularity: 92,
    palette: ['#4a0e17', '#14090d', '#c9a96e'],
  },
  {
    id: 9002,
    name: 'Céline Sciamma',
    role: 'Director',
    knownForDepartment: 'Directing',
    birthday: '1978-11-12',
    placeOfBirth: 'Pontoise, France',
    biography:
      'French filmmaker and screenwriter renowned for razor-sharp, empathetic studies of desire, identity, and the female gaze.',
    popularity: 88,
    palette: ['#182b3a', '#161116', '#c9a96e'],
  },
  {
    id: 9003,
    name: 'Bong Joon-ho',
    role: 'Director',
    knownForDepartment: 'Directing',
    birthday: '1969-09-14',
    placeOfBirth: 'Daegu, South Korea',
    biography:
      'Oscar-winning South Korean director blending dark social satire, genre subversion, and meticulous architectural staging.',
    popularity: 95,
    palette: ['#132419', '#0b120e', '#c9a96e'],
  },
  {
    id: 9004,
    name: 'Denis Villeneuve',
    role: 'Director',
    knownForDepartment: 'Directing',
    birthday: '1967-10-03',
    placeOfBirth: 'Trois-Rivières, Canada',
    biography:
      'Canadian filmmaker known for monumental speculative cinema, atmospheric tension, and tactile world-building.',
    popularity: 96,
    palette: ['#1c252c', '#0d1114', '#c9a96e'],
  },
  {
    id: 9005,
    name: 'Park Chan-wook',
    role: 'Director',
    knownForDepartment: 'Directing',
    birthday: '1963-08-23',
    placeOfBirth: 'Seoul, South Korea',
    biography:
      'Master Korean stylist celebrated at Cannes for precision editing, moral ambiguity, and lush neo-noir melodrama.',
    popularity: 89,
    palette: ['#0f2b36', '#081821', '#c9a96e'],
  },
  {
    id: 9006,
    name: 'Tony Leung Chiu-wai',
    role: 'Actor',
    knownForDepartment: 'Acting',
    birthday: '1962-06-27',
    placeOfBirth: 'Hong Kong',
    biography:
      'One of Asia’s most acclaimed screen performers, famed for his collaborations with Wong Kar-wai and expressive restraint.',
    popularity: 94,
    palette: ['#3d1313', '#120b0d', '#c9a96e'],
  },
  {
    id: 9007,
    name: 'Sandra Hüller',
    role: 'Actor',
    knownForDepartment: 'Acting',
    birthday: '1978-04-30',
    placeOfBirth: 'Suhl, Germany',
    biography:
      'German stage and screen actress acclaimed internationally for fearless, nuanced performances across European cinema.',
    popularity: 87,
    palette: ['#22272e', '#101419', '#c9a96e'],
  },
  {
    id: 9008,
    name: 'Paul Mescal',
    role: 'Actor',
    knownForDepartment: 'Acting',
    birthday: '1996-02-02',
    placeOfBirth: 'Maynooth, Ireland',
    biography:
      'Irish actor recognized for deeply vulnerable, understated performances in contemporary independent cinema.',
    popularity: 90,
    palette: ['#16324f', '#0d1824', '#c9a96e'],
  },
  {
    id: 9009,
    name: 'Song Kang-ho',
    role: 'Actor',
    knownForDepartment: 'Acting',
    birthday: '1967-01-17',
    placeOfBirth: 'Gimhae, South Korea',
    biography:
      'Cannes Best Actor laureate and cornerstone of modern Korean cinema, anchoring acclaimed thrillers and dramas.',
    popularity: 91,
    palette: ['#132419', '#0b1014', '#c9a96e'],
  },
  {
    id: 9010,
    name: 'Amy Adams',
    role: 'Actor',
    knownForDepartment: 'Acting',
    birthday: '1974-08-20',
    placeOfBirth: 'Vicenza, Italy',
    biography:
      'Six-time Academy Award nominee celebrated for emotionally grounded lead performances across drama and speculative cinema.',
    popularity: 93,
    palette: ['#1c252c', '#121318', '#c9a96e'],
  },
];

export const MOCK_PEOPLE_PROFILES: PersonProfile[] = RAW_MOCK_PEOPLE.map((raw) => {
  const directedMovies = MOCK_MOVIES.filter(
    (m) => m.director.toLowerCase() === raw.name.toLowerCase()
  );
  const actedMovies = MOCK_MOVIES.filter((m) =>
    m.cast.some((c) => c.name.toLowerCase() === raw.name.toLowerCase())
  );

  const combinedMap = new Map<number, (typeof MOCK_MOVIES)[number]>();
  for (const m of [...directedMovies, ...actedMovies]) {
    combinedMap.set(m.id, m);
  }
  const popularMovies = Array.from(combinedMap.values()).sort((a, b) => b.rating - a.rating);

  const genreSet = new Set(popularMovies.flatMap((m) => m.genres));
  const langSet = new Set(popularMovies.map((m) => m.language));

  return {
    id: raw.id,
    name: raw.name,
    role: raw.role,
    knownForDepartment: raw.knownForDepartment,
    profileUrl: createPortraitUrl(raw.name, raw.role, raw.palette),
    popularity: raw.popularity,
    knownForTitles: popularMovies.slice(0, 3).map((m) => m.title),
    genres: Array.from(genreSet),
    languages: Array.from(langSet),
    biography: raw.biography,
    birthday: raw.birthday,
    placeOfBirth: raw.placeOfBirth,
    directedMovies,
    actedMovies,
    popularMovies,
  };
});

export const MOCK_PEOPLE_SUMMARIES: PersonSummary[] = MOCK_PEOPLE_PROFILES.map(
  ({
    biography: _bio,
    birthday: _bday,
    placeOfBirth: _pob,
    directedMovies: _dir,
    actedMovies: _act,
    popularMovies: _pop,
    ...summary
  }) => summary
);
