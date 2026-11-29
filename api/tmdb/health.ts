import { hasTmdbCredentials } from '../../server/tmdbProxy';

export async function GET(): Promise<Response> {
  const configured = hasTmdbCredentials({
    apiKey: process.env.TMDB_API_KEY,
    readAccessToken: process.env.TMDB_READ_ACCESS_TOKEN,
  });

  return Response.json(
    { ok: true, tmdbConfigured: configured },
    {
      headers: {
        'Cache-Control': 'no-store',
      },
    }
  );
}
