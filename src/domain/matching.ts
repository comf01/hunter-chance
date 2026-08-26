// Matching engine — deterministic, explainable, side-effect free.
// score = Σ weight_i × fit_i, every fit in [0, 1]. Blockers are surfaced, not hidden.
import {
  CAPITAL_BANDS,
  RISK_LEVELS,
  type Blocker,
  type CapitalBand,
  type MatchBreakdown,
  type MatchResult,
  type OpportunityFacts,
  type ProfileMap,
  type RiskLevel,
} from './types';

export const MATCH_WEIGHTS: Readonly<Record<keyof MatchBreakdown, number>> = {
  skillFit: 0.35,
  capitalFit: 0.15,
  timeFit: 0.15,
  riskFit: 0.1,
  interestFit: 0.1,
  speedFit: 0.15,
};

const clamp01 = (n: number): number => Math.min(1, Math.max(0, n));
const bandIndex = (band: CapitalBand): number => CAPITAL_BANDS.indexOf(band);
const riskIndex = (risk: RiskLevel): number => RISK_LEVELS.indexOf(risk);

/** Skill level 1..5 → 0.25..1 (level 4 and 5 both count as full). Missing → 0. */
export function levelScore(level: number | undefined): number {
  if (level === undefined || level <= 0) return 0;
  return clamp01(level / 4);
}

export interface SkillFitResult {
  fit: number;
  missingRequiredSkillIds: string[];
  weakSkillIds: string[];
}

export function skillFit(profile: ProfileMap, opp: OpportunityFacts): SkillFitResult {
  if (opp.skills.length === 0) return { fit: 1, missingRequiredSkillIds: [], weakSkillIds: [] };

  let weighted = 0;
  let totalWeight = 0;
  let requiredCount = 0;
  const missing: string[] = [];
  const weak: string[] = [];

  for (const req of opp.skills) {
    const level = profile.skillLevels[req.skillId];
    weighted += req.weight * levelScore(level);
    totalWeight += req.weight;
    if (req.isRequired) {
      requiredCount += 1;
      if (level === undefined || level <= 0) missing.push(req.skillId);
      else if (level < 3) weak.push(req.skillId);
    }
  }

  const base = totalWeight === 0 ? 1 : weighted / totalWeight;
  // Each missing required skill removes up to 40% of the skill fit (proportionally).
  const penalty = requiredCount === 0 ? 0 : 0.4 * (missing.length / requiredCount);
  return { fit: clamp01(base * (1 - penalty)), missingRequiredSkillIds: missing, weakSkillIds: weak };
}

export function capitalFit(profileBand: CapitalBand, oppBand: CapitalBand): { fit: number; blocker: boolean } {
  const gap = bandIndex(oppBand) - bandIndex(profileBand);
  if (gap <= 0) return { fit: 1, blocker: false };
  return { fit: clamp01(1 - 0.35 * gap), blocker: gap >= 2 };
}

export function timeFit(hoursPerWeek: number, minHoursPerWeek: number): { fit: number; blocker: boolean } {
  if (minHoursPerWeek <= 0) return { fit: 1, blocker: false };
  const ratio = hoursPerWeek / minHoursPerWeek;
  if (ratio >= 1) return { fit: 1, blocker: false };
  return { fit: clamp01(ratio), blocker: ratio < 0.5 };
}

/** Higher tolerance than the opportunity's risk is never penalised. */
export function riskFit(tolerance: RiskLevel, level: RiskLevel): number {
  const gap = riskIndex(level) - riskIndex(tolerance);
  if (gap <= 0) return 1;
  return gap === 1 ? 0.6 : 0.2;
}

/** Interest is a soft signal: 0.3 floor, up to 1 with full tag overlap; 0.5 when the opportunity has no tags. */
export function interestFit(interestTagIds: ReadonlyArray<string>, oppTagIds: ReadonlyArray<string>): number {
  if (oppTagIds.length === 0) return 0.5;
  const mine = new Set(interestTagIds);
  let overlap = 0;
  for (const tagId of oppTagIds) if (mine.has(tagId)) overlap += 1;
  return clamp01(0.3 + 0.7 * (overlap / oppTagIds.length));
}

/** First revenue within a quarter of the horizon → 1; at or beyond the horizon → 0.1; linear in between. */
export function speedFit(timeToFirstRevenueDays: number, horizonMonths: number): number {
  const horizonDays = Math.max(1, horizonMonths) * 30;
  const ratio = timeToFirstRevenueDays / horizonDays;
  if (ratio <= 0.25) return 1;
  if (ratio >= 1) return 0.1;
  return clamp01(1 - 0.9 * ((ratio - 0.25) / 0.75));
}

export function scoreOpportunity(profile: ProfileMap, opp: OpportunityFacts): MatchResult {
  const skills = skillFit(profile, opp);
  const capital = capitalFit(profile.capitalBand, opp.capitalBand);
  const time = timeFit(profile.hoursPerWeek, opp.minHoursPerWeek);

  const breakdown: MatchBreakdown = {
    skillFit: skills.fit,
    capitalFit: capital.fit,
    timeFit: time.fit,
    riskFit: riskFit(profile.riskTolerance, opp.riskLevel),
    interestFit: interestFit(profile.interestTagIds, opp.tagIds),
    speedFit: speedFit(opp.timeToFirstRevenueDays, profile.horizonMonths),
  };

  const blockers: Blocker[] = [];
  if (skills.missingRequiredSkillIds.length > 0) blockers.push('missing_required_skill');
  if (capital.blocker) blockers.push('capital_short');
  if (time.blocker) blockers.push('hours_short');

  const keys = Object.keys(MATCH_WEIGHTS) as Array<keyof MatchBreakdown>;
  const raw = keys.reduce((acc, key) => acc + MATCH_WEIGHTS[key] * breakdown[key], 0);

  return {
    opportunityId: opp.id,
    score: Math.round(clamp01(raw) * 100),
    breakdown,
    missingRequiredSkillIds: skills.missingRequiredSkillIds,
    weakSkillIds: skills.weakSkillIds,
    blockers,
  };
}

/** Sorted by score desc; ties broken by faster time-to-first-revenue. */
export function rankOpportunities(profile: ProfileMap, opps: ReadonlyArray<OpportunityFacts>): MatchResult[] {
  const ttfr = new Map<string, number>();
  for (const opp of opps) ttfr.set(opp.id, opp.timeToFirstRevenueDays);

  return opps
    .map((opp) => scoreOpportunity(profile, opp))
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return (ttfr.get(a.opportunityId) ?? 0) - (ttfr.get(b.opportunityId) ?? 0);
    });
}
