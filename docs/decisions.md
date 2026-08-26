# Architecture Decisions (ADR-style)

Format per decision: Decision · Alternatives · Why · Cost · How to change later.

## D1 — Modular monolith on Next.js (App Router); no separate backend
- Alternatives: separate FastAPI/Express service; Supabase Edge Functions as the API.
- Why: the P0 backend is CRUD + a pure scoring function. Server Actions and Server Components cover it with one deployable and one type system.
- Cost: business logic runs inside Next; heavy background work later would need a worker.
- Change later: `src/domain` is I/O-free and `src/data` is the only Supabase-aware layer — either can be lifted into a service unchanged.

## D2 — Supabase Auth, email + password only
- Alternatives: magic link, OAuth providers.
- Why: smallest surface that unblocks the core flow; email confirmation stays on (Supabase default).
- Cost: signup friction from confirmation email; no social login.
- Change later: add providers in the Supabase dashboard + one button in `AuthForm`.

## D3 — P0 matching is deterministic over a curated catalog; no LLM in the core
- Alternatives: LLM-driven profile extraction and opportunity generation; live web discovery.
- Why: works without API keys or cost, fully testable, and the score is explainable component by component (`src/domain/matching.ts`). Trust in the recommendation depends on that explainability.
- Cost: catalog freshness depends on curation; "thinking style" signals are not captured.
- Change later: P1 adds an LLM enrichment layer behind a server-side key (profile refinement, plan narrative). P2 adds ingestion of live opportunities into the same `opportunities` tables.

## D4 — Matches are computed on request, never persisted
- Alternatives: `matches` table refreshed on profile change.
- Why: pure function over ≤ a few hundred rows; zero staleness bugs; only user actions (`opportunity_states`, `plans`) are stored.
- Cost: recomputed per page load (negligible at this scale).
- Change later: cache per (user, profile.updated_at) if the catalog grows to thousands.

## D5 — Relational dictionaries (skills, interest_tags) instead of JSON columns
- Why: FK integrity, enumerable UI, indexable joins, and constraints the DB enforces.
- Cost: adding a skill is a seed row, not a free-text field.

## D6 — Atomic map save via `save_profile_map` RPC (SECURITY INVOKER)
- Alternatives: 4 sequential client writes.
- Why: profile + map + skills + interests must not end half-written; the RPC is one transaction and still runs under the caller's RLS.
- Cost: one piece of logic lives in SQL (migration 0004).
- Change later: replace with a Postgres function per aggregate if more atomic writes appear.

## D7 — `profiles` row auto-created by an auth trigger; `profile_maps` existence = onboarding complete
- Why: avoids nullable "not yet" columns; routing decision is a single existence check.

## D8 — Verification channel: Vercel build runs `typecheck + tests + build`
- Why: the build environment has no local command execution; `vercel.json` makes every deploy a CI run and the build log the evidence.
- Cost: a failing test blocks deploys (intended).

## D9 — No ESLint in P0
- Why: `tsc --strict` + `noUncheckedIndexedAccess` catch the classes of bugs that matter here; ESLint config churn (flat config) was not worth the risk without a local runtime.
- Change later: add `eslint-config-next` and a `lint` step to `verify`.

## D10 — Seed data is regenerated from the live project, not hand-maintained in the repo
- Why: the catalog was seeded directly into the Supabase project; the canonical copy is the database.
- How: `psql "$DATABASE_URL" -tAX -f supabase/dump_catalog.sql > supabase/seed.sql` (see README). Commit the result.
- Why a generator instead of `supabase db dump --data-only`: a raw dump carries every public table — user rows included — and emits COPY blocks whose row order changes between dumps, making diffs unreadable. `dump_catalog.sql` selects the six catalog tables only, orders by slug, pins dictionary/opportunity ids, and resolves link rows by slug. Output is idempotent (`on conflict do nothing`) and stable: regenerating an unchanged catalog produces a byte-identical file.
