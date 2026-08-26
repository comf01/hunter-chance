// Domain types: pure data shapes, independent of Supabase/Next.
// The string unions mirror the Postgres enums in supabase/migrations.

export const CAPITAL_BANDS = ['none', 'micro', 'small', 'medium', 'large'] as const;
export type CapitalBand = (typeof CAPITAL_BANDS)[number];

export const RISK_LEVELS = ['low', 'medium', 'high'] as const;
export type RiskLevel = (typeof RISK_LEVELS)[number];

export const MARKET_SCOPES = ['local', 'regional', 'global'] as const;
export type MarketScope = (typeof MARKET_SCOPES)[number];

export const OPPORTUNITY_CATEGORIES = [
  'micro_saas',
  'services',
  'content_audience',
  'niche_commerce',
  'ai_enabled_services',
  'local_digitization',
  'marketplace_arbitrage',
  'education_products',
] as const;
export type OpportunityCategory = (typeof OPPORTUNITY_CATEGORIES)[number];

export const OPPORTUNITY_STATUSES = ['shortlisted', 'testing', 'discarded'] as const;
export type OpportunityStatus = (typeof OPPORTUNITY_STATUSES)[number];

export const PLAN_HORIZONS = [14, 30] as const;
export type PlanHorizon = (typeof PLAN_HORIZONS)[number];

/** The user's knowledge map as the matching engine sees it. */
export interface ProfileMap {
  capitalBand: CapitalBand;
  hoursPerWeek: number;
  riskTolerance: RiskLevel;
  horizonMonths: number;
  targetMonthlyIncomeUsd: number;
  marketScope: MarketScope;
  /** skillId -> level (1..5). Absent key = user does not have the skill. */
  skillLevels: Readonly<Record<string, number>>;
  /** interest tag ids */
  interestTagIds: ReadonlyArray<string>;
}

export interface OpportunitySkillRequirement {
  skillId: string;
  /** 1..3 — how much this skill matters for the opportunity */
  weight: number;
  /** required = cannot start without it (missing it is a blocker) */
  isRequired: boolean;
}

/** Facts about an opportunity needed for scoring (no display fields). */
export interface OpportunityFacts {
  id: string;
  category: OpportunityCategory;
  capitalBand: CapitalBand;
  timeToFirstRevenueDays: number;
  minHoursPerWeek: number;
  difficulty: number;
  riskLevel: RiskLevel;
  marketScope: MarketScope;
  skills: ReadonlyArray<OpportunitySkillRequirement>;
  tagIds: ReadonlyArray<string>;
}

export type Blocker = 'missing_required_skill' | 'capital_short' | 'hours_short';

/** Every component is in [0, 1]. */
export interface MatchBreakdown {
  skillFit: number;
  capitalFit: number;
  timeFit: number;
  riskFit: number;
  interestFit: number;
  speedFit: number;
}

export interface MatchResult {
  opportunityId: string;
  /** 0..100 */
  score: number;
  breakdown: MatchBreakdown;
  /** required skills the user does not have at all */
  missingRequiredSkillIds: string[];
  /** required skills the user has only at level 1–2 */
  weakSkillIds: string[];
  blockers: Blocker[];
}

/** A generated (not yet persisted) validation-plan step. */
export interface PlanStepDraft {
  position: number;
  dayFrom: number;
  dayTo: number;
  title: string;
  description: string;
}
