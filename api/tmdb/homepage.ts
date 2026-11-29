import { getServerTmdbCredentials, getTmdbHomepageData, hasTmdbCredentials } from '../_tmdbProxy.js';

export async function GET(): Promise<Response> {
  const creds = getServerTmdbCredentials();

  if (!hasTmdbCredentials(creds)) {
    return Response.json(
      { error: 'TMDB API credentials not configured on server.', configured: false },
      { status: 503 }
    );
  }

  try {
    const data = await getTmdbHomepageData(creds);
    return Response.json(data, {
      headers: {
        'Cache-Control': 's-maxage=300, stale-while-revalidate=600',
      },
    });
  } catch (error) {
    console.error('TMDB homepage proxy error:', error);
    return Response.json(
      { error: 'Failed to load homepage data from TMDB.' },
      { status: 502 }
    );
  }
}
