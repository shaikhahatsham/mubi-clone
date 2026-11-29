import { getServerTmdbCredentials, getTmdbPersonProfile, hasTmdbCredentials } from '../_tmdbProxy.js';

export async function GET(request: Request): Promise<Response> {
  const creds = getServerTmdbCredentials();

  if (!hasTmdbCredentials(creds)) {
    return Response.json(
      { error: 'TMDB API credentials not configured on server.', configured: false },
      { status: 503 }
    );
  }

  const { searchParams } = new URL(request.url);
  const rawId = searchParams.get('id');
  const personId = Number(rawId);

  if (!rawId || !Number.isInteger(personId) || personId <= 0) {
    return Response.json(
      { error: 'Valid positive numeric person id is required.' },
      { status: 400 }
    );
  }

  try {
    const data = await getTmdbPersonProfile(creds, personId);
    return Response.json(data, {
      headers: {
        'Cache-Control': 's-maxage=600, stale-while-revalidate=1200',
      },
    });
  } catch (error) {
    console.error(`TMDB person profile error for id ${personId}:`, error);
    return Response.json(
      { error: 'Failed to load person profile from TMDB.' },
      { status: 502 }
    );
  }
}
