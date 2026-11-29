import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';
import type { IncomingMessage, ServerResponse } from 'node:http';
import {
  getTmdbHomepageData,
  getTmdbMovieDetail,
  getTmdbMoviesList,
  getTmdbPeopleList,
  getTmdbPersonProfile,
  hasTmdbCredentials,
} from './api/_tmdbProxy.js';
import type { Genre, MovieQueryOptions } from './src/types/movie';
import type { PersonRole } from './src/types/person';

function sendJson(res: ServerResponse, status: number, body: unknown): void {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(body));
}

function tmdbLocalProxyPlugin(): Plugin {
  return {
    name: 'kino-tmdb-local-proxy',
    configureServer(server) {
      server.middlewares.use(async (req: IncomingMessage, res: ServerResponse, next) => {
        if (!req.url || !req.url.startsWith('/api/tmdb/')) {
          next();
          return;
        }

        // Load ALL env vars (empty prefix) strictly on the Node server side
        const env = loadEnv(server.config.mode, process.cwd(), '');
        const creds = {
          apiKey: env.TMDB_API_KEY,
          readAccessToken: env.TMDB_READ_ACCESS_TOKEN,
        };

        const parsedUrl = new URL(req.url, 'http://localhost');

        if (parsedUrl.pathname === '/api/tmdb/health') {
          sendJson(res, 200, { ok: true, tmdbConfigured: hasTmdbCredentials(creds) });
          return;
        }

        if (!hasTmdbCredentials(creds)) {
          sendJson(res, 503, {
            error: 'TMDB credentials are not set in .env',
            configured: false,
          });
          return;
        }

        try {
          if (parsedUrl.pathname === '/api/tmdb/homepage') {
            const data = await getTmdbHomepageData(creds);
            sendJson(res, 200, data);
            return;
          }

          if (parsedUrl.pathname === '/api/tmdb/movies') {
            const genre = (parsedUrl.searchParams.get('genre') as Genre | 'All' | null) ?? 'All';
            const search = parsedUrl.searchParams.get('q') ?? '';
            const sortBy =
              (parsedUrl.searchParams.get('sort') as MovieQueryOptions['sortBy'] | null) ?? 'featured';
            const collectionId = parsedUrl.searchParams.get('collection') ?? undefined;
            const language = parsedUrl.searchParams.get('lang') ?? undefined;
            const data = await getTmdbMoviesList(creds, {
              genre,
              search,
              sortBy,
              collectionId,
              language,
            });
            sendJson(res, 200, data);
            return;
          }

          if (parsedUrl.pathname === '/api/tmdb/movie') {
            const rawId = parsedUrl.searchParams.get('id');
            const movieId = Number(rawId);
            if (!rawId || !Number.isInteger(movieId) || movieId <= 0) {
              sendJson(res, 400, { error: 'Valid numeric movie id is required.' });
              return;
            }
            const data = await getTmdbMovieDetail(creds, movieId);
            sendJson(res, 200, data);
            return;
          }

          if (parsedUrl.pathname === '/api/tmdb/people') {
            const query = parsedUrl.searchParams.get('q') ?? '';
            const roleParam = parsedUrl.searchParams.get('role');
            const role: PersonRole | 'All' =
              roleParam === 'Director' || roleParam === 'Actor' ? roleParam : 'All';
            const data = await getTmdbPeopleList(creds, { query, role });
            sendJson(res, 200, data);
            return;
          }

          if (parsedUrl.pathname === '/api/tmdb/person') {
            const rawId = parsedUrl.searchParams.get('id');
            const personId = Number(rawId);
            if (!rawId || !Number.isInteger(personId) || personId <= 0) {
              sendJson(res, 400, { error: 'Valid numeric person id is required.' });
              return;
            }
            const data = await getTmdbPersonProfile(creds, personId);
            sendJson(res, 200, data);
            return;
          }

          sendJson(res, 404, { error: 'Unknown TMDB proxy route.' });
        } catch (error) {
          console.error('Local TMDB proxy error:', error);
          sendJson(res, 502, { error: 'Upstream TMDB request failed.' });
        }
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), tmdbLocalProxyPlugin()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 5173,
    open: false,
  },
});
