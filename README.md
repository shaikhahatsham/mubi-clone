# KINO — Curated Movie Discovery Platform

A dark, editorial movie discovery and streaming showcase inspired by MUBI, built with **React**, **TypeScript**, **Vite**, **Tailwind CSS**, and **React Router**.

## Features

- **Curated Homepage**: Rotating widescreen hero banner, Film of the Day spotlight, Trending Cinema, Popular Selections, and Curated Collections.
- **Catalogue & Genre Filtering**: Responsive movie grid on `/discover` with dynamic search, sorting, and genre filter pills.
- **Instant Search Overlay**: Live search modal accessible from the navigation bar or `/` keyboard shortcut.
- **Movie Details**: Dedicated `/movie/:id` pages with poster, backdrop, synopsis, curator notes, cast, festival recognition, and related films.
- **Trailer Playback**: Embedded YouTube trailer modal (`TrailerModal`) with keyboard/click dismiss and direct YouTube fallback.
- **Watchlist Persistence**: Add/remove films on `/watchlist` with automatic `LocalStorage` persistence.
- **Mock & Proxy Architecture**: Ships with curated offline-ready mock data and supports a backend TMDB proxy via `VITE_API_PROXY_URL` without exposing API secrets in client code.

## Tech Stack

- React 18 + TypeScript
- Vite 6
- Tailwind CSS v3
- React Router v6
- Lucide React

## Getting Started

```bash
# 1. Install dependencies
npm install

# 2. Configure public environment variables (optional)
cp .env.example .env

# 3. Start development server
npm run dev
```

## Environment & Security

See [`.env.example`](.env.example). Never prefix private API secrets (`TMDB_API_KEY`, `TMDB_READ_ACCESS_TOKEN`, or Supabase service role keys) with `VITE_`, as `VITE_*` variables are bundled into client-side JavaScript.
