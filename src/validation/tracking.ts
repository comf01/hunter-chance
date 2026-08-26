// Validation for user actions on opportunities: status tracking, plan start, step completion.
import { z } from 'zod';
import { OPPORTUNITY_STATUSES } from '@/domain/types';

const uuid = z.string().uuid('معرّف غير صالح');

export const opportunityStateSchema = z.object({
  opportunityId: uuid,
  status: z.enum(OPPORTUNITY_STATUSES, { message: 'حالة غير صالحة' }),
  notes: z.string().trim().max(2000, 'الحد الأقصى 2000 حرف').default(''),
});
export type OpportunityStateInput = z.infer<typeof opportunityStateSchema>;

export const startPlanSchema = z.object({
  opportunityId: uuid,
  horizonDays: z
    .union([z.literal('14'), z.literal('30'), z.literal(14), z.literal(30)], { message: 'الأفق 14 أو 30 يومًا' })
    .transform((value): 14 | 30 => (Number(value) === 14 ? 14 : 30)),
});
export type StartPlanInput = z.infer<typeof startPlanSchema>;

export const toggleStepSchema = z.object({
  stepId: uuid,
  planId: uuid,
  isDone: z.union([z.literal('true'), z.literal('false')]).transform((value) => value === 'true'),
});
export type ToggleStepInput = z.infer<typeof toggleStepSchema>;

/** Flatten a ZodError into a field → first message map plus a summary line. */
export function fieldErrorsOf(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.length > 0 ? String(issue.path[0]) : '_form';
    if (!(key in out)) out[key] = issue.message;
  }
  return out;
}
