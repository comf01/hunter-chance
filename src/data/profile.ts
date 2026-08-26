// The user's knowledge map: read (profiles + profile_maps + skills + interests) and atomic save via RPC.
import type { ProfileMap } from '@/domain/types';
import type { ProfileMapInput } from '@/validation/profile';
import type { Tables } from './database.types';
import type { DbClient } from './supabase-server';

export interface ProfileMapRecord {
  profile: Tables<'profiles'>;
  map: Tables<'profile_maps'>;
  skills: Array<{ skill_id: string; level: number }>;
  interestTagIds: string[];
}

export async function getProfileMap(db: DbClient, userId: string): Promise<ProfileMapRecord | null> {
  const [profileRes, mapRes, skillsRes, interestsRes] = await Promise.all([
    db.from('profiles').select('*').eq('id', userId).maybeSingle(),
    db.from('profile_maps').select('*').eq('profile_id', userId).maybeSingle(),
    db.from('profile_skills').select('skill_id, level').eq('profile_id', userId),
    db.from('profile_interests').select('tag_id').eq('profile_id', userId),
  ]);
  if (profileRes.error) throw profileRes.error;
  if (mapRes.error) throw mapRes.error;
  if (skillsRes.error) throw skillsRes.error;
  if (interestsRes.error) throw interestsRes.error;
  if (profileRes.data === null || mapRes.data === null) return null;

  return {
    profile: profileRes.data,
    map: mapRes.data,
    skills: skillsRes.data,
    interestTagIds: interestsRes.data.map((row) => row.tag_id),
  };
}

export function toDomainProfile(record: ProfileMapRecord): ProfileMap {
  const skillLevels: Record<string, number> = {};
  for (const skill of record.skills) skillLevels[skill.skill_id] = skill.level;
  return {
    capitalBand: record.map.capital_band,
    hoursPerWeek: record.map.hours_per_week,
    riskTolerance: record.map.risk_tolerance,
    horizonMonths: record.map.horizon_months,
    targetMonthlyIncomeUsd: record.map.target_monthly_income_usd,
    marketScope: record.map.market_scope,
    skillLevels,
    interestTagIds: record.interestTagIds,
  };
}

/** One transaction on the DB side (see migration 0004). RLS still applies inside. */
export async function saveProfileMap(db: DbClient, input: ProfileMapInput): Promise<void> {
  const { error } = await db.rpc('save_profile_map', {
    p_display_name: input.displayName,
    p_country_code: input.countryCode,
    p_capital_band: input.capitalBand,
    p_hours_per_week: input.hoursPerWeek,
    p_risk_tolerance: input.riskTolerance,
    p_horizon_months: input.horizonMonths,
    p_target_monthly_income_usd: input.targetMonthlyIncomeUsd,
    p_market_scope: input.marketScope,
    p_goals: input.goals,
    p_constraints_note: input.constraintsNote,
    p_skills: input.skills.map((skill) => ({ skill_id: skill.skillId, level: skill.level })),
    p_interest_tag_ids: input.interestTagIds,
  });
  if (error) throw error;
}
