// Server-side validation for the knowledge map (onboarding). Mirrors DB constraints exactly.
import { z } from 'zod';
import { CAPITAL_BANDS, MARKET_SCOPES, RISK_LEVELS } from '@/domain/types';

const uuid = z.string().uuid('معرّف غير صالح');

export const profileMapSchema = z.object({
  displayName: z.string().trim().min(1, 'الاسم مطلوب').max(80, 'الاسم طويل جدًا'),
  countryCode: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z]{2}$/, 'رمز البلد يجب أن يكون حرفين مثل SA'),
  capitalBand: z.enum(CAPITAL_BANDS, { message: 'اختر شريحة رأس المال' }),
  hoursPerWeek: z.coerce.number().int().min(1, 'ساعة واحدة على الأقل').max(80, 'الحد الأقصى 80 ساعة'),
  riskTolerance: z.enum(RISK_LEVELS, { message: 'اختر مستوى تحمل المخاطر' }),
  horizonMonths: z.coerce.number().int().min(1, 'شهر واحد على الأقل').max(24, 'الحد الأقصى 24 شهرًا'),
  targetMonthlyIncomeUsd: z.coerce.number().int().min(0, 'لا يمكن أن يكون سالبًا').max(1_000_000, 'قيمة غير واقعية'),
  marketScope: z.enum(MARKET_SCOPES, { message: 'اختر نطاق السوق' }),
  goals: z.string().trim().max(1000, 'الحد الأقصى 1000 حرف').default(''),
  constraintsNote: z.string().trim().max(1000, 'الحد الأقصى 1000 حرف').default(''),
  skills: z
    .array(
      z.object({
        skillId: uuid,
        level: z.coerce.number().int().min(1).max(5),
      }),
    )
    .min(1, 'اختر مهارة واحدة على الأقل')
    .max(60),
  interestTagIds: z.array(uuid).max(40),
});

export type ProfileMapInput = z.infer<typeof profileMapSchema>;

const SKILL_PREFIX = 'skill_';
const INTEREST_PREFIX = 'interest_';

/**
 * Shapes raw FormData into the object profileMapSchema expects.
 * Skills arrive as `skill_<uuid>=<level>` (0 or empty = not selected); interests as `interest_<uuid>=on`.
 * Returns `unknown` on purpose: the schema is the only source of truth.
 */
export function profileFormToInput(formData: FormData): unknown {
  const skills: Array<{ skillId: string; level: string }> = [];
  const interestTagIds: string[] = [];

  for (const [key, value] of formData.entries()) {
    if (typeof value !== 'string') continue;
    if (key.startsWith(SKILL_PREFIX)) {
      if (value !== '' && value !== '0') skills.push({ skillId: key.slice(SKILL_PREFIX.length), level: value });
    } else if (key.startsWith(INTEREST_PREFIX)) {
      interestTagIds.push(key.slice(INTEREST_PREFIX.length));
    }
  }

  const text = (name: string): string => {
    const value = formData.get(name);
    return typeof value === 'string' ? value : '';
  };

  return {
    displayName: text('displayName'),
    countryCode: text('countryCode'),
    capitalBand: text('capitalBand'),
    hoursPerWeek: text('hoursPerWeek'),
    riskTolerance: text('riskTolerance'),
    horizonMonths: text('horizonMonths'),
    targetMonthlyIncomeUsd: text('targetMonthlyIncomeUsd'),
    marketScope: text('marketScope'),
    goals: text('goals'),
    constraintsNote: text('constraintsNote'),
    skills,
    interestTagIds,
  };
}
