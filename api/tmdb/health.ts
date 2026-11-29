import { getServerTmdbCredentials, hasTmdbCredentials } from '../_tmdbProxy.js';

export async function GET(): Promise<Response> {
  const configured = hasTmdbCredentials(getServerTmdbCredentials());

  return Response.json(
    { ok: true, tmdbConfigured: configured },
    {
      headers: {
        'Cache-Control': 'no-store',
      },
    }
  );
}
