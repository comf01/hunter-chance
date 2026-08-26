# Schema (P0)

Source of truth: `supabase/migrations/`. Types: `src/data/database.types.ts` (generated).

## Entities

| Table | Purpose | Owner column | Client access |
|---|---|---|---|
| `skills` | canonical skill dictionary (slug, name_ar/en, category) | — | SELECT (authenticated) |
| `interest_tags` | canonical interest dictionary | — | SELECT (authenticated) |
| `profiles` | identity row, auto-created by `handle_new_user` trigger on `auth.users` insert | `id = auth.uid()` | owner: all |
| `profile_maps` | the knowledge map (capital band, hours/week, risk tolerance, horizon, target income, market scope, goals, constraints). Existence = onboarding complete | `profile_id` | owner: all |
| `profile_skills` | (profile, skill, level 1–5) | `profile_id` | owner: all |
| `profile_interests` | (profile, tag) | `profile_id` | owner: all |
| `opportunities` | curated catalog: titles/summaries/revenue model (ar/en), category, capital band, time-to-first-revenue, min hours, difficulty, risk, market scope, is_active | — | SELECT where `is_active` |
| `opportunity_skills` | (opportunity, skill, weight 1–3, is_required) | — | SELECT |
| `opportunity_tags` | (opportunity, tag) | — | SELECT |
| `opportunity_sources` | evidence links per opportunity (unique per url) | — | SELECT |
| `opportunity_states` | user's status per opportunity: shortlisted / testing / discarded + notes | `user_id` | owner: all |
| `plans` | one validation plan per (user, opportunity), horizon 14 or 30 days | `user_id` | owner: all |
| `plan_steps` | ordered steps (position, day_from/day_to 1–30, title, description, is_done, done_at) | via parent plan | owner: all |

## Enums
- `capital_band`: none, micro (<$1k), small ($1k–5k), medium ($5k–25k), large (>$25k)
- `risk_level`: low, medium, high
- `market_scope`: local, regional, global
- `opportunity_category`: micro_saas, services, content_audience, niche_commerce, ai_enabled_services, local_digitization, marketplace_arbitrage, education_products
- `opportunity_status`: shortlisted, testing, discarded
- `source_type`: report, article, launch, dataset, community, marketplace

## Functions
- `set_updated_at()` — trigger helper (no API execute).
- `handle_new_user()` — SECURITY DEFINER trigger on `auth.users`; inserts `profiles` (no API execute).
- `save_profile_map(...)` — SECURITY INVOKER; atomic upsert of profile + map, replace of skills and interests. Execute: authenticated only.

## RLS summary
Every table has RLS enabled. Catalog tables: read-only for `authenticated`, no client writes (managed by migrations/seed). User tables: SELECT/INSERT/UPDATE/DELETE restricted to `auth.uid()` (plan_steps through the owning plan). `anon` sees nothing.

## Verified behaviour (see docs/build-log.md, Phase 4)
Owner isolation, catalog visibility, atomic replace semantics of the RPC, and anon denial were executed against the live project inside a rolled-back transaction.
