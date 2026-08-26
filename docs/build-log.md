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
Phase: 9–12 — Tests, Hardening, Documentation, Final verification
Status: pending the first green build.
