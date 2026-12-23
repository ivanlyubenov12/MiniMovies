# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

- `npm run dev` starts the Vite dev server.
- `npm run build` runs `tsc -b` and then `vite build` (output in `dist/`).
- `npm run lint` runs oxlint.
- `npm test` runs Vitest once. For a single file use `npx vitest run src/lib/player.test.ts`. Add `-t "<name>"` to run one test.

Copy `.env.example` to `.env.local` and set `VITE_TMDB_KEY`. `VITE_PROXY_URL` is optional. Accounts need `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`. Without them the app runs with no sign-in button.

## Architecture

Vite + React 19 + TypeScript SPA with no backend. It uses `HashRouter`, so deep links work on a static host without a 404 fallback. `CNAME` points the host at `movies.minifinance.app`. `legacy/index.html` is the original single-file version, kept for reference.

It's a browsable library, not a search page. Routes (`App.tsx`): `/` home shelves, `/movies` and `/series` (genre filter + infinite grid), `/list`, `/search?q=`, `/title/:type/:id` (detail), `/watch/:type/:id?s=&e=` (player).

- `src/api/tmdb.ts` is the only module that talks to TMDB. It normalizes everything into `Title` / `Details` / `Episode`, and it de-duplicates on `type-id` because movie and TV id spaces overlap. `img(path, size)` builds image URLs.
- `src/lib/library.ts` is the persistence layer: a `useSyncExternalStore` store backed by `localStorage` (`minimovies:library:v1`) holding `history` (continue watching), `list` (My list) and `watched` episodes. `Watch` calls `recordWatch` on every title/season/episode change.
- Accounts are optional (Supabase, browser client only, no backend). `src/lib/supabase.ts` returns `null` when unconfigured. Sign-in is email + password (`signInWithPassword` / `signUp`) because there is no custom SMTP, so Supabase can't send emails: "Confirm email" must stay off in Supabase and there is no password reset. Nothing is read from the URL, which `HashRouter` owns. With `VITE_TURNSTILE_SITE_KEY` set, `Turnstile` adds a Cloudflare challenge and its token goes to Supabase as `captchaToken` on every attempt. `src/lib/sync.ts` stores the whole `Library` as one JSON row in `public.libraries` (schema and row-level security in `supabase/schema.sql`). The first sync on a device merges local and remote (`mergeLibraries`), later syncs take whichever has the newer `updatedAt`, and local edits are pushed after a short debounce. Signing out clears the local library, so it never leaks to the next account on that device.
- Resume means the last title, season and episode, plus watched episodes and a progress bar. The player is a cross-origin iframe, so playback time can't be read. Don't try to build timestamp resume without changing the provider.
- `src/lib/player.ts` builds the `vidsrc.me` embed URL, routed through `VITE_PROXY_URL` when set.
- Home's hero shows the last-watched title with a Resume button, or the top trending title when history is empty.
- `src/index.css` is the only stylesheet. It uses CSS variables (Night Plum palette, one accent `--lamp` for progress, resume and focus) and the fonts Big Shoulders Display (titles) and Hanken Grotesk (body).

## Notes

- The old TMDB key is still in git history and in `legacy/index.html`. It should be rotated.
- Tests sit next to the code as `*.test.ts`, and `vitest/globals` types are enabled in `tsconfig.app.json`.
