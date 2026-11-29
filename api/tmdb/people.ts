import { getServerTmdbCredentials, getTmdbPeopleList, hasTmdbCredentials } from '../_tmdbProxy.js';
import type { PersonRole } from '../../src/types/person.js';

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
    const query = searchParams.get('q') ?? '';
    const roleParam = searchParams.get('role');
    const role: PersonRole | 'All' =
      roleParam === 'Director' || roleParam === 'Actor' ? roleParam : 'All';

    const data = await getTmdbPeopleList(creds, { query, role });
    return Response.json(data, {
      headers: {
        'Cache-Control': 's-maxage=300, stale-while-revalidate=600',
      },
    });
  } catch (error) {
    console.error('TMDB people proxy error:', error);
    return Response.json(
      { error: 'Failed to load actors and directors from TMDB.' },
      { status: 502 }
    );
  }
}
