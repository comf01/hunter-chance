# Build Log

Verification vocabulary: **Verified** = executed and observed · **Inferred** = reasoned, not run · **Not tested** = not executed yet.

---
Phase: 1 — Discovery
Goal: Define user, JTBD, core outcome, P0/P1/P2.
Changes: Product scoped to: knowledge map → explainable ranked matches over a curated catalog → 14/30-day compressed validation plan → tracking. LLM enrichment deferred to P1, live discovery to P2.
Files changed: — (docs/decisions.md D3)
Commands executed: —
Tests: —
Result: Scope fixed.
Known issues: —
Next: Architecture.

---
Phase: 2 — Architecture
Goal: Stack + layering.
Changes: Next.js 15 / TypeScript strict / Tailwind 3 / Supabase (Auth + Postgres + RLS) / zod / vitest. Layers: app · domain (pure) · data · validation · auth · actions.
Files changed: docs/decisions.md
Result: Decided (D1–D9).
Next: Repository + database.

---
Phase: 4 — Database
Goal: Schema, RLS, seed, atomic map save, indexes.
Changes: Project `hunter-chance` (ref hjqemzuzucekpytcnkhc, eu-central-1). Migrations: 20260826183221_init_schema, 20260826183647_harden_trigger_functions (created in a parallel session, adopted as source of truth), 20260826191219_add_fk_indexes, 20260826191234_save_profile_map_rpc. Catalog seeded: 34 skills, 20 tags, 26 opportunities, 101 skill links (35 required), 58 tag links, 40 sources.
Files changed: supabase/migrations/*.sql
Commands executed: apply_migration ×2; security advisor; performance advisor; RLS scenario inside a rolled-back transaction.
Tests (Verified):
- Security advisor: 0 findings.
- Performance advisor: 5 INFO unindexed FKs → fixed by 0003.
- Trigger creates `profiles` with display_name from signup metadata.
- `save_profile_map` as owner: map 1 / skills 3 / interests 2; owner sees 26 opportunities.
- Re-save replaces (skills 1 / interests 0), no accumulation.
- Other user: sees 0 of owner's rows, sees catalog.
- anon: sees 0 rows everywhere (catalog included).
- `auth.users` count after rollback = 0 (no residue).
Result: Verified.
Known issues: seed.sql not yet dumped into the repo (D10).
Next: Application code.

---
Phase: 3/5/6/7/8 — Repository, Auth, Domain, UI, Integration
Goal: Complete P0 code tree.
Changes: Domain engine (`matching.ts`, `planning.ts`), validation (zod), data layer (typed, RLS-scoped), auth actions + session helpers, middleware, server actions, UI pages (landing/config panel, login, signup, onboarding, matches, opportunity detail, plan, tracked) with loading / empty / error states.
Files changed: src/**, tests/**, package.json, tsconfig.json, next.config.ts, tailwind.config.ts, postcss.config.js, vitest.config.ts, vercel.json, .gitignore, .env.example, README.md, docs/*
Commands executed: none (no local runtime in the build session).
Tests: Not tested — 3 test files written (matching, planning, validation); first execution happens in the Vercel build (`npm run verify`).
Result: Code complete; compilation and tests pending.
Known issues: `next build` + `tsc` not yet run; expect a first-build fix loop.
Next: Push to GitHub → link Vercel → read build log → fix → repeat until green.

---
Phase: 9 — First verification run
Goal: Execute `npm run verify` for the first time (typecheck + tests + build) and run the app.
Changes: `@supabase/ssr` 0.5.2 → 0.12.5; `package-lock.json` committed (the repo had no lockfile, so `^2.47.0` floated to supabase-js 2.112.4).
Root cause of the 23 typecheck errors: `@supabase/ssr@0.5.2` type-imports `GenericSchema` from the deep path
`@supabase/supabase-js/dist/module/lib/types`, which no longer exists after supabase-js restructured its dist.
`skipLibCheck: true` silenced the broken import, so `createServerClient<Database>` lost its schema and every typed
query/RPC collapsed to `never`. Isolated by comparing `createClient` (typed correctly) against `createServerClient`
(collapsed) on the same `Database`. No application code needed changing.
Commands executed: `npm install`; `npm run typecheck`; `npm test`; `npm run build`; `npx next start` + route probes.
Tests (Verified):
- vitest: 39/39 passed on the first run (matching 14, planning 18, validation 7) — passed before the fix too, since
  the domain layer has no Supabase dependency.
- `tsc --noEmit`: 23 errors before the upgrade, 0 after.
- `next build`: compiled successfully; 9 routes + middleware (93.7 kB); shared JS 103 kB.
- Missing env: `/` renders the explicit "التطبيق غير مهيأ" page naming both variables; no crash.
- Route guard with env set, signed out: `/matches`, `/tracked`, `/onboarding`, `/plans/abc`, `/opportunities/foo`
  all 307 → `/login?next=<path>`. Public `/`, `/login`, `/signup` → 200; unknown path → 404.
Result: Verified — `npm run verify` is green.
Known issues: `supabase/seed.sql` still missing (D10); the app was not exercised against a live database
(no anon key in this environment), so sign-up → onboarding → matches is still Not tested end-to-end.
Next: dump `seed.sql`; run the flow against the live project.

---
Phase: 10 — Catalog seed
Goal: Close D10's known issue — produce the missing `supabase/seed.sql`.
Changes: Added `supabase/dump_catalog.sql` (generator) and the generated `supabase/seed.sql`
(34 skills, 20 tags, 26 opportunities, 101 skill links / 35 required, 58 tag links, 40 sources).
The generator reads the six catalog tables only, so it cannot emit user rows; ids are pinned for
skills/tags/opportunities and link rows resolve parents by slug; every statement is
`on conflict do nothing`. Chosen over `supabase db dump --data-only`, which dumps user tables too
and emits COPY blocks with unstable row order.
Commands executed: MCP `execute_sql` against the reference project (read-only) to emit the blocks;
local PostgreSQL 16 scratch cluster with `auth.users` / `auth.uid()` / Supabase roles stubbed, to
apply the migrations and the seed for real; `psql -f`; vitest against the seeded catalog.
Tests (Verified):
- Per-table md5 of every emitted block matches the reference project exactly (6/6 blocks).
- All 4 migrations apply cleanly to an empty PostgreSQL 16 database.
- Seed applies to that database: 34 / 20 / 26 / 101 (35 required) / 58 / 40 — matches Phase 4.
- Idempotent: a second run inserts 0 rows and leaves counts unchanged.
- Round-trip is exact: regenerating from the freshly seeded database reproduces the committed
  `seed.sql` byte-for-byte, and its content md5s equal the reference project's.
- `rankOpportunities` over the seeded catalog: 26 scored, range 45..84, ranking monotonic, no
  out-of-range scores.
Result: Verified.
Known issues: the app itself still has not run against a live database (no anon key in the build
environment), so sign-up → onboarding → matches remains Not tested end-to-end.
Next: run the flow against the live project.

---
Phase: 11–12 — Hardening, Final verification
Status: pending.
