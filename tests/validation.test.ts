import { describe, expect, it } from 'vitest';
import { signInSchema, signUpSchema } from '@/validation/auth';
import { profileFormToInput, profileMapSchema } from '@/validation/profile';
import { fieldErrorsOf, opportunityStateSchema, startPlanSchema, toggleStepSchema } from '@/validation/tracking';

const U1 = '11111111-1111-4111-8111-111111111111';
const U2 = '22222222-2222-4222-8222-222222222222';
const U3 = '33333333-3333-4333-8333-333333333333';

const validProfile = {
  displayName: ' خالد ',
  countryCode: 'sa',
  capitalBand: 'micro',
  hoursPerWeek: '12',
  riskTolerance: 'medium',
  horizonMonths: '6',
  targetMonthlyIncomeUsd: '3000',
  marketScope: 'regional',
  goals: '',
  constraintsNote: '',
  skills: [{ skillId: U1, level: '4' }],
  interestTagIds: [U2],
};

describe('profileMapSchema', () => {
  it('accepts a valid map, trims text and upper-cases the country code', () => {
    const result = profileMapSchema.safeParse(validProfile);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.displayName).toBe('خالد');
      expect(result.data.countryCode).toBe('SA');
      expect(result.data.hoursPerWeek).toBe(12);
      expect(result.data.skills[0]?.level).toBe(4);
    }
  });

  it('rejects out-of-range numbers, empty skills and malformed ids', () => {
    expect(profileMapSchema.safeParse({ ...validProfile, hoursPerWeek: '0' }).success).toBe(false);
    expect(profileMapSchema.safeParse({ ...validProfile, horizonMonths: '25' }).success).toBe(false);
    expect(profileMapSchema.safeParse({ ...validProfile, skills: [] }).success).toBe(false);
    expect(profileMapSchema.safeParse({ ...validProfile, skills: [{ skillId: 'nope', level: '3' }] }).success).toBe(false);
    expect(profileMapSchema.safeParse({ ...validProfile, capitalBand: 'huge' }).success).toBe(false);
  });
});

describe('profileFormToInput', () => {
  it('collects selected skills with levels and checked interests from form fields', () => {
    const form = new FormData();
    form.set('displayName', 'خالد');
    form.set('countryCode', 'SA');
    form.set('capitalBand', 'micro');
    form.set('hoursPerWeek', '12');
    form.set('riskTolerance', 'medium');
    form.set('horizonMonths', '6');
    form.set('targetMonthlyIncomeUsd', '3000');
    form.set('marketScope', 'regional');
    form.set(`skill_${U1}`, '4');
    form.set(`skill_${U2}`, '0');
    form.set(`interest_${U3}`, 'on');

    const parsed = profileMapSchema.safeParse(profileFormToInput(form));
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.skills).toEqual([{ skillId: U1, level: 4 }]);
      expect(parsed.data.interestTagIds).toEqual([U3]);
      expect(parsed.data.goals).toBe('');
    }
  });
});

describe('auth schemas', () => {
  it('normalises email and enforces password length', () => {
    const ok = signUpSchema.safeParse({ email: '  Person@Example.COM ', password: 'longenough', displayName: 'X' });
    expect(ok.success).toBe(true);
    if (ok.success) expect(ok.data.email).toBe('person@example.com');
    expect(signInSchema.safeParse({ email: 'person@example.com', password: 'short' }).success).toBe(false);
    expect(signInSchema.safeParse({ email: 'not-an-email', password: 'longenough' }).success).toBe(false);
  });
});

describe('tracking schemas', () => {
  it('accepts only the two supported plan horizons', () => {
    const fourteen = startPlanSchema.safeParse({ opportunityId: U1, horizonDays: '14' });
    expect(fourteen.success && fourteen.data.horizonDays).toBe(14);
    expect(startPlanSchema.safeParse({ opportunityId: U1, horizonDays: '15' }).success).toBe(false);
  });

  it('validates status and note length', () => {
    expect(opportunityStateSchema.safeParse({ opportunityId: U1, status: 'testing', notes: 'ok' }).success).toBe(true);
    expect(opportunityStateSchema.safeParse({ opportunityId: U1, status: 'maybe' }).success).toBe(false);
    expect(opportunityStateSchema.safeParse({ opportunityId: U1, status: 'testing', notes: 'x'.repeat(2001) }).success).toBe(false);
  });

  it('parses step toggles and flattens errors to the first message per field', () => {
    const toggled = toggleStepSchema.safeParse({ stepId: U1, planId: U2, isDone: 'true' });
    expect(toggled.success && toggled.data.isDone).toBe(true);

    const bad = opportunityStateSchema.safeParse({ opportunityId: 'x', status: 'maybe' });
    expect(bad.success).toBe(false);
    if (!bad.success) {
      const errors = fieldErrorsOf(bad.error);
      expect(Object.keys(errors).sort()).toEqual(['opportunityId', 'status']);
    }
  });
});
