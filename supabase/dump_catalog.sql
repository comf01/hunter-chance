-- Regenerates supabase/seed.sql from a live Hunter Chance database (see docs/decisions.md D10).
--
--   psql "$DATABASE_URL" -tAX -f supabase/dump_catalog.sql > supabase/seed.sql
--
-- Emits catalog tables only. User tables are never read, so a dump taken from a project with
-- real users cannot leak them. Rows are ordered by slug so regenerating produces a stable diff.
with header as (
  select $h$-- Hunter Chance — catalog seed (P0)
--
-- Canonical copy of the curated catalog: skills, interest tags, opportunities and their
-- skill/tag/source links. GENERATED — do not edit by hand.
-- Regenerate with: psql "$DATABASE_URL" -tAX -f supabase/dump_catalog.sql > supabase/seed.sql
-- See docs/decisions.md D10.
--
-- Contains catalog data only. No user rows (profiles, profile_maps, profile_skills,
-- profile_interests, opportunity_states, plans, plan_steps) are ever seeded.
--
-- Apply after the migrations:
--   supabase db push
--   psql "$DATABASE_URL" -f supabase/seed.sql
-- Re-runnable: every statement is ON CONFLICT DO NOTHING, so it never duplicates or
-- overwrites. To pick up edits made in the dashboard, regenerate this file instead.
--
-- Dictionary and opportunity ids are pinned so they stay stable across environments;
-- link rows resolve their parents by slug, so they stay readable in diffs.

begin;$h$ as t
), skills as (
  select string_agg(format('  (%L, %L, %L, %L, %L)', id, slug, name_ar, name_en, category), E',\n' order by slug) t,
         count(*) n from public.skills
), tags as (
  select string_agg(format('  (%L, %L, %L, %L)', id, slug, name_ar, name_en), E',\n' order by slug) t,
         count(*) n from public.interest_tags
), opps as (
  select string_agg(format('  (%L, %L, %L, %L, %L, %L, %L, %L, %L, %L, %s, %s, %s, %L, %L, %L)',
           id, slug, title_ar, title_en, summary_ar, summary_en, revenue_model_ar, revenue_model_en,
           category, capital_band, time_to_first_revenue_days, min_hours_per_week, difficulty,
           risk_level, market_scope, is_active), E',\n' order by slug) t,
         count(*) n from public.opportunities
), oskills as (
  select string_agg(l, E',\n' order by a, b) t, count(*) n, count(*) filter (where req) req from (
    select format('  (%L, %L, %s, %L)', o.slug, s.slug, os.weight, os.is_required) l, o.slug a, s.slug b, os.is_required req
    from public.opportunity_skills os
    join public.opportunities o on o.id = os.opportunity_id
    join public.skills s on s.id = os.skill_id) z
), otags as (
  select string_agg(l, E',\n' order by a, b) t, count(*) n from (
    select format('  (%L, %L)', o.slug, g.slug) l, o.slug a, g.slug b
    from public.opportunity_tags ot
    join public.opportunities o on o.id = ot.opportunity_id
    join public.interest_tags g on g.id = ot.tag_id) z
), osources as (
  select string_agg(l, E',\n' order by a, b) t, count(*) n from (
    select format('  (%L, %L, %L, %L, %L)', o.slug, src.title, src.url, src.source_type, src.published_on) l,
           o.slug a, src.url b
    from public.opportunity_sources src
    join public.opportunities o on o.id = src.opportunity_id) z
)
select concat_ws(E'\n',
  header.t,
  '',
  format('-- ---------- skills (%s) ----------', skills.n),
  'insert into public.skills (id, slug, name_ar, name_en, category) values',
  skills.t,
  'on conflict do nothing;',
  '',
  format('-- ---------- interest_tags (%s) ----------', tags.n),
  'insert into public.interest_tags (id, slug, name_ar, name_en) values',
  tags.t,
  'on conflict do nothing;',
  '',
  format('-- ---------- opportunities (%s) ----------', opps.n),
  'insert into public.opportunities (',
  '  id, slug, title_ar, title_en, summary_ar, summary_en, revenue_model_ar, revenue_model_en,',
  '  category, capital_band, time_to_first_revenue_days, min_hours_per_week, difficulty,',
  '  risk_level, market_scope, is_active',
  ') values',
  opps.t,
  'on conflict do nothing;',
  '',
  format('-- ---------- opportunity_skills (%s) ----------', oskills.n),
  '-- Parents resolved by slug so the rows stay readable; weight 1..3, is_required = blocker if missing.',
  'insert into public.opportunity_skills (opportunity_id, skill_id, weight, is_required)',
  'select o.id, s.id, v.weight::smallint, v.is_required::boolean',
  'from (values',
  oskills.t,
  ') as v(opportunity_slug, skill_slug, weight, is_required)',
  'join public.opportunities o on o.slug = v.opportunity_slug',
  'join public.skills s on s.slug = v.skill_slug',
  'on conflict do nothing;',
  '',
  format('-- ---------- opportunity_tags (%s) ----------', otags.n),
  'insert into public.opportunity_tags (opportunity_id, tag_id)',
  'select o.id, t.id',
  'from (values',
  otags.t,
  ') as v(opportunity_slug, tag_slug)',
  'join public.opportunities o on o.slug = v.opportunity_slug',
  'join public.interest_tags t on t.slug = v.tag_slug',
  'on conflict do nothing;',
  '',
  format('-- ---------- opportunity_sources (%s) ----------', osources.n),
  '-- Evidence links shown on the opportunity page.',
  'insert into public.opportunity_sources (opportunity_id, title, url, source_type, published_on)',
  'select o.id, v.title, v.url, v.source_type::public.source_type, v.published_on::date',
  'from (values',
  osources.t,
  ') as v(opportunity_slug, title, url, source_type, published_on)',
  'join public.opportunities o on o.slug = v.opportunity_slug',
  'on conflict do nothing;',
  '',
  'commit;',
  '',
  '-- Expected after a successful run:',
  format('--   skills %s · interest_tags %s · opportunities %s', skills.n, tags.n, opps.n),
  format('--   opportunity_skills %s (%s required) · opportunity_tags %s · opportunity_sources %s', oskills.n, oskills.req, otags.n, osources.n)
)
from header, skills, tags, opps, oskills, otags, osources;
