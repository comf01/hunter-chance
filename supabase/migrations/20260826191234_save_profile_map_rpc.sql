-- 0004_save_profile_map_rpc
-- Atomic save of the user's knowledge map (profile + map + skills + interests) in one transaction.
-- SECURITY INVOKER: runs under the caller's role, so RLS policies still apply to every write.
create or replace function public.save_profile_map(
  p_display_name text,
  p_country_code text,
  p_capital_band public.capital_band,
  p_hours_per_week smallint,
  p_risk_tolerance public.risk_level,
  p_horizon_months smallint,
  p_target_monthly_income_usd integer,
  p_market_scope public.market_scope,
  p_goals text,
  p_constraints_note text,
  p_skills jsonb,
  p_interest_tag_ids uuid[]
)
returns void
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
begin
  if v_uid is null then
    raise exception 'not authenticated' using errcode = '42501';
  end if;

  update public.profiles
     set display_name = p_display_name,
         country_code = p_country_code
   where id = v_uid;
  if not found then
    insert into public.profiles (id, display_name, country_code)
    values (v_uid, p_display_name, p_country_code);
  end if;

  insert into public.profile_maps (
    profile_id, capital_band, hours_per_week, risk_tolerance, horizon_months,
    target_monthly_income_usd, market_scope, goals, constraints_note
  ) values (
    v_uid, p_capital_band, p_hours_per_week, p_risk_tolerance, p_horizon_months,
    p_target_monthly_income_usd, p_market_scope, p_goals, p_constraints_note
  )
  on conflict (profile_id) do update set
    capital_band = excluded.capital_band,
    hours_per_week = excluded.hours_per_week,
    risk_tolerance = excluded.risk_tolerance,
    horizon_months = excluded.horizon_months,
    target_monthly_income_usd = excluded.target_monthly_income_usd,
    market_scope = excluded.market_scope,
    goals = excluded.goals,
    constraints_note = excluded.constraints_note;

  delete from public.profile_skills where profile_id = v_uid;
  insert into public.profile_skills (profile_id, skill_id, level)
  select v_uid, (s ->> 'skill_id')::uuid, (s ->> 'level')::smallint
    from jsonb_array_elements(coalesce(p_skills, '[]'::jsonb)) as s;

  delete from public.profile_interests where profile_id = v_uid;
  insert into public.profile_interests (profile_id, tag_id)
  select v_uid, t from unnest(coalesce(p_interest_tag_ids, '{}'::uuid[])) as t;
end;
$$;

revoke execute on function public.save_profile_map(text, text, public.capital_band, smallint, public.risk_level, smallint, integer, public.market_scope, text, text, jsonb, uuid[]) from public, anon;
grant execute on function public.save_profile_map(text, text, public.capital_band, smallint, public.risk_level, smallint, integer, public.market_scope, text, text, jsonb, uuid[]) to authenticated;
