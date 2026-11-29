import { getTmdbMovieDetail, hasTmdbCredentials } from '../../server/tmdbProxy';

export async function GET(request: Request): Promise<Response> {
  const creds = {
    apiKey: process.env.TMDB_API_KEY,
    readAccessToken: process.env.TMDB_READ_ACCESS_TOKEN,
  };

  if (!hasTmdbCredentials(creds)) {
    return Response.json(
      { error: 'TMDB API credentials not configured on server.', configured: false },
      { status: 503 }
    );
  }

  const { searchParams } = new URL(request.url);
  const rawId = searchParams.get('id');
  const movieId = Number(rawId);

  if (!rawId || !Number.isInteger(movieId) || movieId <= 0) {
    return Response.json({ error: 'Valid positive numeric movie id is required.' }, { status: 400 });
  }

  try {
    const data = await getTmdbMovieDetail(creds, movieId);
    return Response.json(data, {
      headers: {
        'Cache-Control': 's-maxage=600, stale-while-revalidate=1200',
      },
    });
  } catch (error) {
    console.error(`TMDB movie detail proxy error for id ${movieId}:`, error);
    return Response.json(
      { error: 'Failed to load movie details from TMDB.' },
      { status: 502 }
    );
  }
}
