-- 0001_init_schema
-- Hunter Chance — core schema (P0)
-- Entities: canonical dictionaries (skills, interest_tags), user map (profiles, profile_maps,
-- profile_skills, profile_interests), curated catalog (opportunities + skills/tags/sources),
-- user actions (opportunity_states, plans, plan_steps).

-- ---------- enums ----------
create type public.capital_band as enum ('none', 'micro', 'small', 'medium', 'large');
-- none = $0 · micro < $1k · small $1k–5k · medium $5k–25k · large > $25k
create type public.risk_level as enum ('low', 'medium', 'high');
create type public.market_scope as enum ('local', 'regional', 'global');
create type public.opportunity_category as enum (
  'micro_saas', 'services', 'content_audience', 'niche_commerce',
  'ai_enabled_services', 'local_digitization', 'marketplace_arbitrage', 'education_products'
);
create type public.opportunity_status as enum ('shortlisted', 'testing', 'discarded');
create type public.source_type as enum ('report', 'article', 'launch', 'dataset', 'community', 'marketplace');

-- ---------- helper: updated_at ----------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------- canonical dictionaries ----------
create table public.skills (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9_]+$'),
  name_ar text not null check (char_length(name_ar) between 1 and 80),
  name_en text not null check (char_length(name_en) between 1 and 80),
  category text not null check (category in ('tech','design','marketing','sales','content','ops','finance','domain','language','network')),
  created_at timestamptz not null default now()
);

create table public.interest_tags (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9_]+$'),
  name_ar text not null check (char_length(name_ar) between 1 and 80),
  name_en text not null check (char_length(name_en) between 1 and 80),
  created_at timestamptz not null default now()
);

-- ---------- user map ----------
-- identity row, auto-created on signup (see handle_new_user)
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text check (char_length(display_name) between 1 and 80),
  country_code char(2) check (country_code ~ '^[A-Z]{2}$'),
  locale text not null default 'ar' check (locale in ('ar', 'en')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- the "map": written atomically when onboarding is submitted. Existence = onboarding complete.
create table public.profile_maps (
  profile_id uuid primary key references public.profiles(id) on delete cascade,
  capital_band public.capital_band not null,
  hours_per_week smallint not null check (hours_per_week between 1 and 80),
  risk_tolerance public.risk_level not null,
  horizon_months smallint not null check (horizon_months between 1 and 24),
  target_monthly_income_usd integer not null check (target_monthly_income_usd between 0 and 1000000),
  market_scope public.market_scope not null default 'global',
  goals text check (char_length(goals) <= 1000),
  constraints_note text check (char_length(constraints_note) <= 1000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.profile_skills (
  profile_id uuid not null references public.profiles(id) on delete cascade,
  skill_id uuid not null references public.skills(id) on delete restrict,
  level smallint not null check (level between 1 and 5),
  created_at timestamptz not null default now(),
  primary key (profile_id, skill_id)
);

create table public.profile_interests (
  profile_id uuid not null references public.profiles(id) on delete cascade,
  tag_id uuid not null references public.interest_tags(id) on delete restrict,
  created_at timestamptz not null default now(),
  primary key (profile_id, tag_id)
);

-- ---------- curated catalog ----------
create table public.opportunities (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9_]+$'),
  title_ar text not null check (char_length(title_ar) between 1 and 120),
  title_en text not null check (char_length(title_en) between 1 and 120),
  summary_ar text not null check (char_length(summary_ar) between 1 and 1000),
  summary_en text not null check (char_length(summary_en) between 1 and 1000),
  revenue_model_ar text not null check (char_length(revenue_model_ar) between 1 and 300),
  revenue_model_en text not null check (char_length(revenue_model_en) between 1 and 300),
  category public.opportunity_category not null,
  capital_band public.capital_band not null,
  time_to_first_revenue_days smallint not null check (time_to_first_revenue_days between 1 and 365),
  min_hours_per_week smallint not null check (min_hours_per_week between 1 and 80),
  difficulty smallint not null check (difficulty between 1 and 5),
  risk_level public.risk_level not null,
  market_scope public.market_scope not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.opportunity_skills (
  opportunity_id uuid not null references public.opportunities(id) on delete cascade,
  skill_id uuid not null references public.skills(id) on delete restrict,
  weight smallint not null check (weight between 1 and 3),
  is_required boolean not null default false,
  primary key (opportunity_id, skill_id)
);

create table public.opportunity_tags (
  opportunity_id uuid not null references public.opportunities(id) on delete cascade,
  tag_id uuid not null references public.interest_tags(id) on delete restrict,
  primary key (opportunity_id, tag_id)
);

create table public.opportunity_sources (
  id uuid primary key default gen_random_uuid(),
  opportunity_id uuid not null references public.opportunities(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 200),
  url text not null check (url ~ '^https?://'),
  source_type public.source_type not null,
  published_on date,
  created_at timestamptz not null default now(),
  unique (opportunity_id, url)
);

-- ---------- user actions ----------
create table public.opportunity_states (
  user_id uuid not null references public.profiles(id) on delete cascade,
  opportunity_id uuid not null references public.opportunities(id) on delete cascade,
  status public.opportunity_status not null,
  notes text check (char_length(notes) <= 2000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, opportunity_id)
);

create table public.plans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  opportunity_id uuid not null references public.opportunities(id) on delete cascade,
  horizon_days smallint not null check (horizon_days in (14, 30)),
  created_at timestamptz not null default now(),
  unique (user_id, opportunity_id)
);

create table public.plan_steps (
  id uuid primary key default gen_random_uuid(),
  plan_id uuid not null references public.plans(id) on delete cascade,
  position smallint not null check (position between 1 and 60),
  day_from smallint not null check (day_from between 1 and 30),
  day_to smallint not null check (day_to between 1 and 30),
  title text not null check (char_length(title) between 1 and 120),
  description text not null check (char_length(description) <= 1000),
  is_done boolean not null default false,
  done_at timestamptz,
  unique (plan_id, position),
  check (day_to >= day_from)
);

-- ---------- triggers ----------
create trigger profiles_set_updated_at before update on public.profiles
  for each row execute function public.set_updated_at();
create trigger profile_maps_set_updated_at before update on public.profile_maps
  for each row execute function public.set_updated_at();
create trigger opportunities_set_updated_at before update on public.opportunities
  for each row execute function public.set_updated_at();
create trigger opportunity_states_set_updated_at before update on public.opportunity_states
  for each row execute function public.set_updated_at();

-- auto-create identity row on signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, nullif(left(coalesce(new.raw_user_meta_data ->> 'display_name', ''), 80), ''))
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------- row level security ----------
alter table public.skills enable row level security;
alter table public.interest_tags enable row level security;
alter table public.profiles enable row level security;
alter table public.profile_maps enable row level security;
alter table public.profile_skills enable row level security;
alter table public.profile_interests enable row level security;
alter table public.opportunities enable row level security;
alter table public.opportunity_skills enable row level security;
alter table public.opportunity_tags enable row level security;
alter table public.opportunity_sources enable row level security;
alter table public.opportunity_states enable row level security;
alter table public.plans enable row level security;
alter table public.plan_steps enable row level security;

-- catalog: read-only for signed-in users; no client writes (managed via migrations/seed)
create policy "skills_select_authenticated" on public.skills
  for select to authenticated using (true);
create policy "interest_tags_select_authenticated" on public.interest_tags
  for select to authenticated using (true);
create policy "opportunities_select_active" on public.opportunities
  for select to authenticated using (is_active);
create policy "opportunity_skills_select_authenticated" on public.opportunity_skills
  for select to authenticated using (true);
create policy "opportunity_tags_select_authenticated" on public.opportunity_tags
  for select to authenticated using (true);
create policy "opportunity_sources_select_authenticated" on public.opportunity_sources
  for select to authenticated using (true);

-- profiles: owner only
create policy "profiles_select_own" on public.profiles
  for select to authenticated using ((select auth.uid()) = id);
create policy "profiles_insert_own" on public.profiles
  for insert to authenticated with check ((select auth.uid()) = id);
create policy "profiles_update_own" on public.profiles
  for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);
create policy "profiles_delete_own" on public.profiles
  for delete to authenticated using ((select auth.uid()) = id);

-- profile_maps: owner only
create policy "profile_maps_select_own" on public.profile_maps
  for select to authenticated using ((select auth.uid()) = profile_id);
create policy "profile_maps_insert_own" on public.profile_maps
  for insert to authenticated with check ((select auth.uid()) = profile_id);
create policy "profile_maps_update_own" on public.profile_maps
  for update to authenticated using ((select auth.uid()) = profile_id) with check ((select auth.uid()) = profile_id);
create policy "profile_maps_delete_own" on public.profile_maps
  for delete to authenticated using ((select auth.uid()) = profile_id);

-- profile_skills: owner only
create policy "profile_skills_select_own" on public.profile_skills
  for select to authenticated using ((select auth.uid()) = profile_id);
create policy "profile_skills_insert_own" on public.profile_skills
  for insert to authenticated with check ((select auth.uid()) = profile_id);
create policy "profile_skills_update_own" on public.profile_skills
  for update to authenticated using ((select auth.uid()) = profile_id) with check ((select auth.uid()) = profile_id);
create policy "profile_skills_delete_own" on public.profile_skills
  for delete to authenticated using ((select auth.uid()) = profile_id);

-- profile_interests: owner only
create policy "profile_interests_select_own" on public.profile_interests
  for select to authenticated using ((select auth.uid()) = profile_id);
create policy "profile_interests_insert_own" on public.profile_interests
  for insert to authenticated with check ((select auth.uid()) = profile_id);
create policy "profile_interests_update_own" on public.profile_interests
  for update to authenticated using ((select auth.uid()) = profile_id) with check ((select auth.uid()) = profile_id);
create policy "profile_interests_delete_own" on public.profile_interests
  for delete to authenticated using ((select auth.uid()) = profile_id);

-- opportunity_states: owner only
create policy "opportunity_states_select_own" on public.opportunity_states
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "opportunity_states_insert_own" on public.opportunity_states
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "opportunity_states_update_own" on public.opportunity_states
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "opportunity_states_delete_own" on public.opportunity_states
  for delete to authenticated using ((select auth.uid()) = user_id);

-- plans: owner only
create policy "plans_select_own" on public.plans
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "plans_insert_own" on public.plans
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "plans_update_own" on public.plans
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "plans_delete_own" on public.plans
  for delete to authenticated using ((select auth.uid()) = user_id);

-- plan_steps: owner via parent plan
create policy "plan_steps_select_own" on public.plan_steps
  for select to authenticated using (
    exists (select 1 from public.plans p where p.id = plan_id and p.user_id = (select auth.uid()))
  );
create policy "plan_steps_insert_own" on public.plan_steps
  for insert to authenticated with check (
    exists (select 1 from public.plans p where p.id = plan_id and p.user_id = (select auth.uid()))
  );
create policy "plan_steps_update_own" on public.plan_steps
  for update to authenticated using (
    exists (select 1 from public.plans p where p.id = plan_id and p.user_id = (select auth.uid()))
  ) with check (
    exists (select 1 from public.plans p where p.id = plan_id and p.user_id = (select auth.uid()))
  );
create policy "plan_steps_delete_own" on public.plan_steps
  for delete to authenticated using (
    exists (select 1 from public.plans p where p.id = plan_id and p.user_id = (select auth.uid()))
  );

-- indexes beyond PK/unique: FK lookups used by RLS subqueries and owner queries
create index plans_user_id_idx on public.plans (user_id);
create index opportunity_states_opportunity_id_idx on public.opportunity_states (opportunity_id);
