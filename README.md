# Up For

Say what you feel like doing. We find people nearby who are up for it, pick a public place and a time
that work for everyone, and set it up once everyone says yes.

## Stack

Next.js (App Router, TypeScript) on Vercel · Supabase (Postgres + PostGIS, Auth, RLS, Realtime, Storage) ·
Claude API via `@anthropic-ai/sdk` (server only) · Google Places API (New) · Resend · Zod · Vitest · Playwright.

## Getting started

```bash
corepack enable pnpm
pnpm install
cp .env.example .env.local     # fill in values
supabase start                 # needs Docker; prints local URL and keys
supabase db reset              # applies migrations + supabase/seed.sql
pnpm dev
```

Local Supabase prints a publishable and secret key on `supabase start`; put them in `.env.local`.

## Scripts

| Script | What it does |
|---|---|
| `pnpm dev` | Next dev server |
| `pnpm lint` / `pnpm typecheck` / `pnpm test` | CI checks |
| `pnpm e2e` | Playwright (desktop 1440 and mobile 375) |
| `pnpm db:types` | Regenerate `lib/db/types.ts` from the local database |
| `pnpm seed:demo` | Create ~60 demo profiles around Roma Norte / Condesa |

## Environments

- **Local:** `supabase start` + `.env.local`
- **Preview:** Supabase project `upfor-staging`, set in Vercel's Preview environment
- **Production:** Supabase project `upfor-prod`, set in Vercel's Production environment

Add the production URL and `https://*-<team>.vercel.app/**` to Supabase Auth → URL configuration →
redirect allow list, or magic links from preview deploys will break.

## Layout

```
app/                  routes
components/           shared UI ported from design/
lib/agents/           intake, plan builder, host, safety
lib/db/               supabase clients (browser, server user, admin)
lib/jobs/             queue, worker, handlers
lib/places/           Places API client and venue rules
emails/               email templates
supabase/migrations/  SQL migrations
design/               exported HTML the pages were ported from
tests/  e2e/
```
