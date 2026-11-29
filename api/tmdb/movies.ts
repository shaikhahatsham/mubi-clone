import { getServerTmdbCredentials, getTmdbMoviesList, hasTmdbCredentials } from '../_tmdbProxy.js';
import type { Genre, MovieQueryOptions } from '../../src/types/movie.js';

export async function GET(request: Request): Promise<Response> {
  const creds = getServerTmdbCredentials();

  if (!hasTmdbCredentials(creds)) {
    return Response.json(
      { error: 'TMDB API credentials not configured on server.', configured: false },
      { status: 503 }
    );
  }

  try {
    const { searchParams } = new URL(request.url);
    const genre = (searchParams.get('genre') as Genre | 'All' | null) ?? 'All';
    const search = searchParams.get('q') ?? '';
    const sortBy = (searchParams.get('sort') as MovieQueryOptions['sortBy'] | null) ?? 'featured';
    const collectionId = searchParams.get('collection') ?? undefined;
    const language = searchParams.get('lang') ?? undefined;

    const data = await getTmdbMoviesList(creds, {
      genre,
      search,
      sortBy,
      collectionId,
      language,
    });

    return Response.json(data, {
      headers: {
        'Cache-Control': 's-maxage=180, stale-while-revalidate=300',
      },
    });
  } catch (error) {
    console.error('TMDB movies list proxy error:', error);
    return Response.json(
      { error: 'Failed to load movies from TMDB.' },
      { status: 502 }
    );
  }
}
