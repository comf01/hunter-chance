import { describe, expect, it } from 'vitest';
import { generatePlanSteps } from '@/domain/planning';
import { OPPORTUNITY_CATEGORIES, PLAN_HORIZONS } from '@/domain/types';

describe('generatePlanSteps', () => {
  for (const horizonDays of PLAN_HORIZONS) {
    for (const category of OPPORTUNITY_CATEGORIES) {
      it(`produces a valid ${horizonDays}-day plan for ${category}`, () => {
        const steps = generatePlanSteps({
          category,
          horizonDays,
          timeToFirstRevenueDays: 30,
          missingSkillNames: [],
        });

        expect(steps.length).toBeGreaterThanOrEqual(5);
        steps.forEach((step, index) => {
          expect(step.position).toBe(index + 1);
          expect(step.dayFrom).toBeGreaterThanOrEqual(1);
          expect(step.dayTo).toBeLessThanOrEqual(horizonDays);
          expect(step.dayTo).toBeGreaterThanOrEqual(step.dayFrom);
          expect(step.title.length).toBeGreaterThan(0);
          expect(step.title.length).toBeLessThanOrEqual(120);
          expect(step.description.length).toBeLessThanOrEqual(1000);
          const previous = steps[index - 1];
          if (previous) expect(step.dayFrom).toBeGreaterThanOrEqual(previous.dayFrom);
        });

        expect(steps[0]?.dayFrom).toBe(1);
        expect(steps[steps.length - 1]?.dayTo).toBe(horizonDays);
      });
    }
  }

  it('adds a gap-closing step naming the missing skills, and omits it when nothing is missing', () => {
    const withGap = generatePlanSteps({
      category: 'services',
      horizonDays: 14,
      timeToFirstRevenueDays: 14,
      missingSkillNames: ['مبيعات', 'كتابة إعلانية'],
    });
    const gapStep = withGap.find((step) => step.description.includes('مبيعات'));
    expect(gapStep).toBeDefined();
    expect(gapStep?.description).toContain('كتابة إعلانية');

    const noGap = generatePlanSteps({
      category: 'services',
      horizonDays: 14,
      timeToFirstRevenueDays: 14,
      missingSkillNames: [],
    });
    expect(noGap.length).toBe(withGap.length - 1);
  });

  it('mentions the opportunity time-to-revenue and the compressed horizon in the first step', () => {
    const steps = generatePlanSteps({
      category: 'micro_saas',
      horizonDays: 30,
      timeToFirstRevenueDays: 90,
      missingSkillNames: [],
    });
    expect(steps[0]?.description).toContain('90');
    expect(steps[0]?.description).toContain('30');
  });
});
