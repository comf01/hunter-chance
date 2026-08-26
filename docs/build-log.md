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
Phase: 11 — Dependency hardening
Goal: Clear the 7 advisories `npm audit` reported (4 moderate, 2 high, 1 critical).
Changes: vitest ^2.1.8 → ^4.1.11; postcss devDependency ^8.4.49 → ^8.5.26; added an npm
`overrides` entry pinning postcss to ^8.5.26 for the whole tree.
Two independent chains:
- critical/moderate — vitest ≤3.2.5 (Vitest UI server can read and execute arbitrary files) plus
  its vite/esbuild/vite-node dependencies. Dev-only, and this project never runs `vitest --ui`,
  but the fix is a dev dependency bump with no config or test changes required.
- high — postcss ≤8.5.22 (XSS via unescaped `</style>`; sourceMappingURL path traversal reading
  arbitrary .map files). The repo's own postcss already resolved to a patched 8.5.26; the
  vulnerable copy was `next/node_modules/postcss`, pinned by next 15.5.24 to exactly 8.4.31.
  next 15.5.24 is the newest 15.x, so no patch exists in the 15 line — `npm audit fix --force`
  wanted next@16.3.3, a framework major. The override keeps postcss inside the same major
  (8.4.31 → 8.5.26) and avoids that upgrade; revisit when moving to Next 16 deliberately.
Commands executed: `npm audit`; `npm audit --json`; `npm install`; `npm run verify`; `npx next start`
plus asset probes.
Tests (Verified):
- `npm audit`: 7 vulnerabilities → **0**.
- Only one postcss copy remains in the tree (8.5.26); the nested vulnerable copy is gone.
- vitest 4.1.11: 39/39 tests pass, no changes needed to `vitest.config.ts` or the tests.
- `tsc --noEmit` clean; `next build` succeeds; all 9 routes unchanged.
- CSS pipeline genuinely runs under the overridden postcss: the built stylesheet serves 200 at
  13,914 bytes and contains the expected Tailwind utilities; `/login` still renders `lang="ar"`
  `dir="rtl"`; `/matches` still redirects 307 while signed out.
Result: Verified.
Known issues: —

---
Phase: 11b — Independent re-verification
Goal: Re-confirm every claim above from a clean state, without reusing earlier artifacts.
Commands executed: `rm -rf node_modules .next`; `npm ci`; `npm run verify`; `npm audit`; fresh
PostgreSQL 16 cluster (migrations + seed replay); RLS scenario as two authenticated users and anon.
Tests (Verified):
- `npm ci` from the committed lockfile resolves @supabase/ssr 0.12.5, supabase-js 2.112.4,
  next 15.5.24, vitest 4.1.11, postcss 8.5.26 — one postcss copy in the tree, 0 vulnerabilities.
  next still *declares* postcss 8.4.31; the override is what collapses it.
- `npm run verify` green from that clean install: typecheck clean, 39/39, build succeeds.
- The branch changes no file under `src/` — the ssr fix was purely a dependency resolution problem.
- No credential is committed: the anon key, publishable key and service-role string appear nowhere
  in the tree; `.env.example` still ships a placeholder.
- Migrations + seed replay on a brand-new database: 34 / 20 / 26 / 101 (35 required) / 58 / 40, no
  orphan link rows, every opportunity carries at least one skill and one source, and regenerating
  from that database reproduces the committed `seed.sql` byte-for-byte.
- RLS reproduced independently (Phase 4 was verified only against the live project). With the
  platform's standard grants in place so RLS is the only barrier: owner A's RPC save writes
  1 map / 2 skills / 2 interests; re-saving with fewer rows leaves 1 skill / 0 interests (atomic
  replace, no accumulation); user B sees 0 of A's rows but all 26 opportunities; B's UPDATE and
  DELETE against A's rows affect 0 rows and A's data is unchanged; `anon` sees 0 everywhere,
  catalog included; an authenticated INSERT into `opportunities` is refused with
  "new row violates row-level security policy".
Result: Verified.

---
Phase: 12 — Final verification (live flow)
Status: **Blocked — environment egress policy.** Running the app against the live project requires
outbound HTTPS to `hjqemzuzucekpytcnkhc.supabase.co`, which this build environment's proxy refuses
at CONNECT with 403 (policy denial, recorded in the proxy status endpoint). The anon key is not the
obstacle. Everything reachable without that host has been verified (Phases 9–11); sign-up →
onboarding → matches → plan → tracking against a live database remains **Not tested** and needs a
session whose egress policy allows the Supabase host, or a local `supabase start` stack.
