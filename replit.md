# replit.md

## Overview

This is a **music streaming web application** called "Stream" — a Spotify-like platform where users can browse songs, search for tracks, create playlists, and listen to music with a persistent audio player. The app features a dark-themed UI with a sidebar navigation, song cards/rows, playlist management, and an audio player bar that persists across page navigation.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript, bundled via Vite
- **Routing**: Wouter (lightweight client-side router) with pages: Home, Search, Library, PlaylistDetail, and NotFound
- **State Management**: Zustand for global audio player state (current song, queue, play/pause, volume). React Query (@tanstack/react-query) for server state (songs, playlists, auth)
- **UI Components**: shadcn/ui (new-york style) built on Radix UI primitives, styled with Tailwind CSS and CSS variables for theming
- **Styling**: Tailwind CSS with a dark-mode-first design. Custom CSS variables define the color scheme. Fonts: Inter (body) and Outfit (headings)
- **Audio Playback**: Native HTML5 `<audio>` element controlled through the Zustand player store. The player component lives at the layout level so it persists across navigation
- **Path Aliases**: `@/` maps to `client/src/`, `@shared/` maps to `shared/`

### Backend Architecture
- **Runtime**: Node.js with Express, written in TypeScript and run via `tsx`
- **API Design**: RESTful JSON API under `/api/` prefix. Routes are defined in `server/routes.ts` with a shared route contract in `shared/routes.ts` that includes Zod schemas for request/response validation
- **Key API Endpoints**:
  - `GET /api/songs` — list songs with optional search
  - `GET /api/songs/:id` — get single song
  - `GET /api/playlists` — list user's playlists (authenticated)
  - `GET /api/playlists/:id` — get playlist with songs
  - `POST /api/playlists` — create playlist (authenticated)
  - `POST /api/playlists/:playlistId/songs` — add song to playlist
  - `DELETE /api/playlists/:playlistId/songs/:songId` — remove song
  - `DELETE /api/playlists/:id` — delete playlist
  - `GET /api/auth/user` — get current authenticated user
- **Development**: Vite dev server with HMR proxied through Express
- **Production Build**: Vite builds frontend to `dist/public`, esbuild bundles server to `dist/index.cjs`

### Data Storage
- **Database**: PostgreSQL via `DATABASE_URL` environment variable
- **ORM**: Drizzle ORM with PostgreSQL dialect
- **Schema** (in `shared/schema.ts`):
  - `users` — user accounts (id, email, name, profile image, timestamps)
  - `sessions` — session storage for authentication
  - `songs` — music tracks (title, artist, album, coverUrl, audioUrl, duration)
  - `playlists` — user playlists (userId, name, description, coverUrl)
  - `playlistSongs` — join table linking playlists to songs
- **Migrations**: Drizzle Kit with `db:push` command for schema synchronization
- **Schema Validation**: drizzle-zod generates Zod schemas from Drizzle table definitions

### Authentication
- **Method**: Replit Auth via OpenID Connect (OIDC)
- **Session Management**: Express sessions stored in PostgreSQL via `connect-pg-simple`
- **Passport.js**: Used with an OIDC strategy for Replit authentication
- **User Upsert**: Users are created/updated on login via `authStorage.upsertUser()`
- **Middleware**: `isAuthenticated` middleware protects routes requiring login
- **Auth Routes**: `/api/login`, `/api/logout`, `/api/auth/user`

### Shared Code
- The `shared/` directory contains code used by both frontend and backend:
  - `schema.ts` — Drizzle table definitions and Zod validation schemas
  - `routes.ts` — API contract with path definitions, Zod input/output schemas
  - `models/auth.ts` — User and session table definitions

## External Dependencies

- **PostgreSQL** — Primary database, connected via `DATABASE_URL` environment variable
- **Replit Auth (OIDC)** — Authentication provider using OpenID Connect. Requires `ISSUER_URL`, `REPL_ID`, and `SESSION_SECRET` environment variables
- **Google Fonts** — Inter, Outfit, DM Sans, Fira Code, Geist Mono, and Architects Daughter fonts loaded via CDN
- **Replit Vite Plugins** — `@replit/vite-plugin-runtime-error-modal`, `@replit/vite-plugin-cartographer`, and `@replit/vite-plugin-dev-banner` for development tooling
- **shadcn/ui** — Component library configured in `components.json` with new-york style, Tailwind CSS variables, and path aliases