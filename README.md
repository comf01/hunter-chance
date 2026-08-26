# Hunter Chance

Hunter Chance turns "what do I actually have?" into a ranked, explainable list of profitable opportunities and a compressed 14/30-day plan to reach a first revenue — or a clear decision to stop.

**Problem it solves:** people pick projects on enthusiasm or imitation, not on the intersection between their real assets (skills, time, capital, risk tolerance, interests) and reality. The product makes that intersection explicit and testable.

## Core flow (P0)
1. Sign up → build your **knowledge map** (skills with levels, interests, capital band, hours/week, risk tolerance, time horizon, target income, market).
2. Get **matches**: every catalog opportunity scored 0–100 with a per-component breakdown (skills 35%, capital 15%, time 15%, speed-to-revenue 15%, risk 10%, interest 10%) and explicit blockers (missing required skill, capital short, hours short).
3. Open an opportunity: summary, revenue model, required skills, evidence links.
4. **Start a compressed plan** (14 or 30 days): offer → minimum sellable thing → 20 prospects → first revenue → decide. Includes a gap-closing step when a required skill is missing.
5. Track opportunities as shortlisted / testing / discarded with notes.

## Stack
Next.js 15 (App Router, Server Actions) · TypeScript (strict, `noUncheckedIndexedAccess`) · Tailwind CSS 3 · Supabase (Auth, Postgres, RLS) · zod · vitest · Vercel.

## Architecture
Modular monolith. See `docs/decisions.md`.

```
src/
  app/          routes (landing/config panel, login, signup, onboarding, matches, opportunities/[slug], plans/[id], tracked)
  domain/       pure logic: matching engine, plan generator, types (no I/O)
  data/         Supabase access, generated DB types, typed queries + RPC
  validation/   zod schemas mirroring DB constraints; FormData shaping
  auth/         session helpers + auth server actions
  actions/      app server actions (profile, tracking)
  components/   forms and shell
  lib/          env, action result shape, error mapping, labels
  middleware.ts session refresh + route guarding
supabase/
  migrations/   reproducible schema (4 files)
  seed.sql      catalog data (generated — see below)
  dump_catalog.sql  regenerates seed.sql from a live database
tests/          vitest: matching, planning, validation
docs/           decisions, schema, build log
```

Authorization is enforced by **Row Level Security** in Postgres, not by the frontend. The app uses only the anon/publishable key.

## Prerequisites
- Node.js ≥ 20, npm
- A Supabase project (the reference one is `hjqemzuzucekpytcnkhc`, region eu-central-1)
- Optional: Supabase CLI (`npm i -g supabase`) for migrations/seed/type generation

## Installation
```bash
git clone <this repo>
cd hunter-chance
npm install
cp .env.example .env.local   # fill NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY
```

## Environment variables
| Name | Where to find it | Secret? |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase → Project Settings → API | no |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase → Project Settings → API (anon or publishable key) | no (RLS-protected) |

Never put the service role key anywhere in this project; it is not needed.

## Supabase setup
Existing project: nothing to do — migrations are already applied and the catalog is seeded.

Fresh project:
```bash
supabase link --project-ref <your-ref>
supabase db push                 # applies supabase/migrations/* in order
psql "$DATABASE_URL" -f supabase/seed.sql   # or paste seed.sql into the SQL editor
npm run db:types                 # regenerate src/data/database.types.ts (edit the project id in package.json)
```
Regenerating `seed.sql` from the reference project (the catalog is curated in the DB, see decision D10):
```bash
psql "$DATABASE_URL" -tAX -f supabase/dump_catalog.sql > supabase/seed.sql
```
`dump_catalog.sql` reads the six catalog tables only — it never touches user tables, so a dump
taken from a project with real users cannot leak them. Rows are ordered by slug, so regenerating
after a catalog edit produces a diff limited to what actually changed. `seed.sql` is re-runnable:
every statement is `on conflict do nothing`.
Auth: email + password. Supabase's "Confirm email" is on by default; for quick local testing you can disable it under Authentication → Providers → Email, or use a real inbox.

## Development
```bash
npm run dev        # http://localhost:3000
```

## Testing
```bash
npm run typecheck  # tsc --noEmit
npm test           # vitest (domain + validation)
npm run verify     # typecheck + test + build — the same command Vercel runs
```
Tests cover: score composition and weights, every fit component and its boundaries, blockers, ranking and tie-breaks, plan generation for all categories × horizons within DB constraints, and validation schemas including FormData shaping.

RLS behaviour (owner isolation, anon denial, atomic RPC replace) was verified directly against the database — see `docs/build-log.md`, Phase 4.

## Build
```bash
npm run build
npm start
```

## Deployment (Vercel)
1. Import the GitHub repository in Vercel.
2. Add the two environment variables.
3. `vercel.json` sets the build command to `npm run verify`, so every deploy runs typecheck + tests + build; a failing test blocks the deploy.

## Project structure notes
- `profiles` is auto-created by a DB trigger on signup; `profile_maps` existing means onboarding is complete.
- Matches are computed on request from a pure function (`src/domain/matching.ts`); only user actions are stored.
- Every server action validates with zod on the server; the browser is untrusted.
- Missing env vars render an explicit "not configured" page instead of crashing.

## Roadmap
- P1: LLM enrichment (profile refinement by conversation, personalized plan narrative) behind a server-side key; catalog admin UI; OAuth.
- P2: live ingestion of global opportunities into the catalog; validated thinking-style assessment; payments/community.
