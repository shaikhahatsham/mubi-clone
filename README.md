# KINO — Curated Movie Discovery Platform

A dark, editorial movie discovery and streaming showcase inspired by MUBI, built with **React**, **TypeScript**, **Vite**, **Tailwind CSS**, and **React Router**, featuring a secure server-side **TMDB API proxy** with automatic offline mock fallback.

## Features

- **Curated Homepage**: Rotating widescreen hero banner, Film of the Day spotlight, Trending Cinema, Popular Selections, and Curated Collections.
- **Live TMDB Integration (Zero Exposed Secrets)**: Server-side proxy routes (`/api/tmdb/*`) work seamlessly in both local Vite development and Vercel production (`api/tmdb/*`), automatically falling back to curated offline data when no TMDB key is configured.
- **Catalogue & Genre Filtering**: Responsive movie grid on `/discover` with dynamic search, sorting, curated collection filtering, and genre filter pills.
- **Instant Search Overlay**: Live search modal accessible from the navigation bar or `/` keyboard shortcut.
- **Movie Details**: Dedicated `/movie/:id` pages with poster, backdrop, synopsis, curator notes, cast, festival recognition, and related recommendations.
- **Trailer Playback**: Embedded YouTube trailer modal (`TrailerModal`) with on-demand trailer resolution and direct YouTube fallback.
- **Watchlist Persistence**: Add/remove any mock or live TMDB film on `/watchlist` with automatic `LocalStorage` persistence.

## Tech Stack

- React 18 + TypeScript
- Vite 6 (with local `/api/tmdb/*` dev proxy middleware)
- Vercel Serverless Functions (`api/tmdb/*`)
- Tailwind CSS v3
- React Router v6
- Lucide React

## Getting Started

```bash
# 1. Install dependencies
npm install

# 2. Configure TMDB credentials (optional — falls back to mock data if omitted)
cp .env.example .env
# Add TMDB_READ_ACCESS_TOKEN or TMDB_API_KEY inside .env

# 3. Start development server (frontend + /api/tmdb proxy)
npm run dev
```

## Environment & Security

See [`.env.example`](.env.example). Never prefix private API secrets (`TMDB_API_KEY`, `TMDB_READ_ACCESS_TOKEN`, or Supabase service role keys) with `VITE_`, as `VITE_*` variables are bundled into client-side JavaScript.
