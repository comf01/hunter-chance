import { describe, expect, it } from 'vitest';
import {
  MATCH_WEIGHTS,
  capitalFit,
  interestFit,
  rankOpportunities,
  riskFit,
  scoreOpportunity,
  skillFit,
  speedFit,
  timeFit,
} from '@/domain/matching';
import type { OpportunityFacts, ProfileMap } from '@/domain/types';

const profile: ProfileMap = {
  capitalBand: 'micro',
  hoursPerWeek: 15,
  riskTolerance: 'medium',
  horizonMonths: 3,
  targetMonthlyIncomeUsd: 2000,
  marketScope: 'regional',
  skillLevels: { web_dev: 4, sales: 3, copywriting: 2 },
  interestTagIds: ['saas', 'automation'],
};

const opp: OpportunityFacts = {
  id: 'opp-1',
  category: 'services',
  capitalBand: 'none',
  timeToFirstRevenueDays: 14,
  minHoursPerWeek: 10,
  difficulty: 2,
  riskLevel: 'low',
  marketScope: 'regional',
  skills: [
    { skillId: 'web_dev', weight: 3, isRequired: true },
    { skillId: 'sales', weight: 2, isRequired: false },
  ],
  tagIds: ['saas'],
};

describe('MATCH_WEIGHTS', () => {
  it('sum to 1 so the score is a true 0..100 percentage', () => {
    const total = Object.values(MATCH_WEIGHTS).reduce((a, b) => a + b, 0);
    expect(total).toBeCloseTo(1, 10);
  });
});

describe('skillFit', () => {
  it('is 1 when the opportunity requires no skills', () => {
    expect(skillFit(profile, { ...opp, skills: [] }).fit).toBe(1);
  });

  it('penalises a missing required skill and reports it', () => {
    const withSkill = skillFit(profile, opp);
    const without = skillFit({ ...profile, skillLevels: { sales: 3 } }, opp);
    expect(withSkill.missingRequiredSkillIds).toEqual([]);
    expect(without.missingRequiredSkillIds).toEqual(['web_dev']);
    expect(without.fit).toBeLessThan(withSkill.fit);
  });

  it('flags required skills held only at level 1–2 as weak', () => {
    const result = skillFit({ ...profile, skillLevels: { web_dev: 2 } }, opp);
    expect(result.weakSkillIds).toEqual(['web_dev']);
    expect(result.missingRequiredSkillIds).toEqual([]);
  });
});

describe('capitalFit', () => {
  it('is full when the user has at least the required band', () => {
    expect(capitalFit('micro', 'micro')).toEqual({ fit: 1, blocker: false });
    expect(capitalFit('large', 'none')).toEqual({ fit: 1, blocker: false });
  });
  it('degrades per band gap and blocks at a gap of two bands or more', () => {
    const oneBand = capitalFit('none', 'micro');
    expect(oneBand.fit).toBeCloseTo(0.65, 10);
    expect(oneBand.blocker).toBe(false);
    expect(capitalFit('none', 'small').blocker).toBe(true);
    expect(capitalFit('none', 'large')).toEqual({ fit: 0, blocker: true });
  });
});

describe('timeFit', () => {
  it('is full with enough hours, linear below, blocked under half', () => {
    expect(timeFit(15, 10)).toEqual({ fit: 1, blocker: false });
    expect(timeFit(5, 10)).toEqual({ fit: 0.5, blocker: false });
    const short = timeFit(4, 10);
    expect(short.fit).toBeCloseTo(0.4, 10);
    expect(short.blocker).toBe(true);
  });
});

describe('riskFit', () => {
  it('never penalises higher tolerance and steps down per gap', () => {
    expect(riskFit('high', 'low')).toBe(1);
    expect(riskFit('low', 'medium')).toBe(0.6);
    expect(riskFit('low', 'high')).toBe(0.2);
  });
});

describe('interestFit', () => {
  it('is neutral without tags, floors at 0.3, reaches 1 on full overlap', () => {
    expect(interestFit(['a'], [])).toBe(0.5);
    expect(interestFit(['x'], ['a', 'b'])).toBeCloseTo(0.3, 10);
    expect(interestFit(['a', 'b'], ['a', 'b'])).toBeCloseTo(1, 10);
  });
});

describe('speedFit', () => {
  it('rewards revenue early in the horizon', () => {
    expect(speedFit(14, 3)).toBe(1);
    expect(speedFit(90, 3)).toBe(0.1);
    expect(speedFit(45, 3)).toBeCloseTo(0.7, 10);
  });
});

describe('scoreOpportunity', () => {
  it('gives a strong fit a high score with no blockers', () => {
    const result = scoreOpportunity(profile, opp);
    expect(result.score).toBeGreaterThanOrEqual(95);
    expect(result.score).toBeLessThanOrEqual(100);
    expect(result.blockers).toEqual([]);
  });

  it('surfaces every blocker and lowers the score', () => {
    const weak: ProfileMap = { ...profile, capitalBand: 'none', hoursPerWeek: 4, skillLevels: { sales: 3 } };
    const demanding: OpportunityFacts = { ...opp, capitalBand: 'small', minHoursPerWeek: 10 };
    const result = scoreOpportunity(weak, demanding);
    expect(result.blockers).toEqual(['missing_required_skill', 'capital_short', 'hours_short']);
    expect(result.score).toBeLessThan(scoreOpportunity(profile, opp).score);
    for (const value of Object.values(result.breakdown)) {
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThanOrEqual(1);
    }
  });
});

describe('rankOpportunities', () => {
  it('sorts by score desc and breaks ties by faster first revenue', () => {
    const fast: OpportunityFacts = { ...opp, id: 'fast', timeToFirstRevenueDays: 10 };
    const slow: OpportunityFacts = { ...opp, id: 'slow', timeToFirstRevenueDays: 20 };
    const poor: OpportunityFacts = { ...opp, id: 'poor', riskLevel: 'high', capitalBand: 'large' };
    const ranked = rankOpportunities(profile, [slow, poor, fast]);
    expect(ranked.map((r) => r.opportunityId)).toEqual(['fast', 'slow', 'poor']);
    expect(ranked[0]?.score).toBe(ranked[1]?.score);
  });

  it('returns an empty list for an empty catalog', () => {
    expect(rankOpportunities(profile, [])).toEqual([]);
  });
});
