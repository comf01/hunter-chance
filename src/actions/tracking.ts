'use server';
// Tracking actions: opportunity status/notes, starting a compressed plan, ticking steps.
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { requireSession } from '@/auth/session';
import { getOpportunityBySlug, listSkills } from '@/data/catalog';
import { getProfileMap, toDomainProfile } from '@/data/profile';
import { createPlanWithSteps, getPlanForOpportunity, removeState, setStepDone, upsertState } from '@/data/tracking';
import { scoreOpportunity } from '@/domain/matching';
import { generatePlanSteps } from '@/domain/planning';
import { describeError, logError } from '@/lib/errors';
import { fail, ok, type ActionState } from '@/lib/result';
import { fieldErrorsOf, opportunityStateSchema, startPlanSchema, toggleStepSchema } from '@/validation/tracking';

const slugSchema = z.string().regex(/^[a-z0-9_]+$/);

export async function saveStateAction(_previous: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = opportunityStateSchema.safeParse({
    opportunityId: formData.get('opportunityId'),
    status: formData.get('status'),
    notes: formData.get('notes') ?? '',
  });
  if (!parsed.success) return fail('تحقق من الحقول المحددة.', fieldErrorsOf(parsed.error));

  const { db, user } = await requireSession();
  try {
    await upsertState(db, user.id, parsed.data);
  } catch (error) {
    logError('tracking.saveState', error);
    return fail(describeError(error).userMessage);
  }
  revalidatePath('/', 'layout');
  return ok('تم الحفظ.');
}

export async function removeStateAction(_previous: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = z.string().uuid().safeParse(formData.get('opportunityId'));
  if (!parsed.success) return fail('معرّف غير صالح.');

  const { db, user } = await requireSession();
  try {
    await removeState(db, user.id, parsed.data);
  } catch (error) {
    logError('tracking.removeState', error);
    return fail(describeError(error).userMessage);
  }
  revalidatePath('/', 'layout');
  return ok('أُزيلت من قائمتك.');
}

export async function startPlanAction(_previous: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = startPlanSchema.safeParse({
    opportunityId: formData.get('opportunityId'),
    horizonDays: formData.get('horizonDays'),
  });
  const slug = slugSchema.safeParse(formData.get('slug'));
  if (!parsed.success || !slug.success) return fail('تحقق من الحقول المحددة.', parsed.success ? undefined : fieldErrorsOf(parsed.error));

  const { db, user } = await requireSession();
  let planId: string;
  try {
    const existing = await getPlanForOpportunity(db, user.id, parsed.data.opportunityId);
    if (existing !== null) {
      planId = existing.id;
    } else {
      const [detail, record, skills] = await Promise.all([
        getOpportunityBySlug(db, slug.data),
        getProfileMap(db, user.id),
        listSkills(db),
      ]);
      if (detail === null || detail.row.id !== parsed.data.opportunityId) return fail('الفرصة غير موجودة.');
      if (record === null) return fail('أكمل خريطتك المعرفية أولًا.');

      const match = scoreOpportunity(toDomainProfile(record), detail.facts);
      const skillName = new Map(skills.map((s) => [s.id, s.name_ar]));
      const steps = generatePlanSteps({
        category: detail.facts.category,
        horizonDays: parsed.data.horizonDays,
        timeToFirstRevenueDays: detail.facts.timeToFirstRevenueDays,
        missingSkillNames: match.missingRequiredSkillIds.map((id) => skillName.get(id) ?? id),
      });
      planId = await createPlanWithSteps(db, user.id, parsed.data.opportunityId, parsed.data.horizonDays, steps);
      await upsertState(db, user.id, { opportunityId: parsed.data.opportunityId, status: 'testing', notes: '' });
    }
  } catch (error) {
    logError('tracking.startPlan', error);
    return fail(describeError(error).userMessage);
  }

  revalidatePath('/', 'layout');
  redirect(`/plans/${planId}`);
}

export async function toggleStepAction(_previous: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = toggleStepSchema.safeParse({
    stepId: formData.get('stepId'),
    planId: formData.get('planId'),
    isDone: formData.get('isDone'),
  });
  if (!parsed.success) return fail('طلب غير صالح.');

  const { db } = await requireSession();
  try {
    await setStepDone(db, parsed.data.planId, parsed.data.stepId, parsed.data.isDone);
  } catch (error) {
    logError('tracking.toggleStep', error);
    return fail(describeError(error).userMessage);
  }
  revalidatePath(`/plans/${parsed.data.planId}`);
  return ok();
}
