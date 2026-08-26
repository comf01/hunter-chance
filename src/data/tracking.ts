// User actions on opportunities: status/notes, validation plans and their steps.
import type { PlanStepDraft } from '@/domain/types';
import type { OpportunityStateInput } from '@/validation/tracking';
import type { Tables } from './database.types';
import type { DbClient } from './supabase-server';

export type StateRow = Tables<'opportunity_states'>;
export type PlanRow = Tables<'plans'>;
export type StepRow = Tables<'plan_steps'>;

export async function listStates(db: DbClient, userId: string): Promise<Map<string, StateRow>> {
  const { data, error } = await db.from('opportunity_states').select('*').eq('user_id', userId);
  if (error) throw error;
  return new Map(data.map((row) => [row.opportunity_id, row]));
}

export async function upsertState(db: DbClient, userId: string, input: OpportunityStateInput): Promise<void> {
  const { error } = await db.from('opportunity_states').upsert(
    { user_id: userId, opportunity_id: input.opportunityId, status: input.status, notes: input.notes },
    { onConflict: 'user_id,opportunity_id' },
  );
  if (error) throw error;
}

export async function removeState(db: DbClient, userId: string, opportunityId: string): Promise<void> {
  const { error } = await db
    .from('opportunity_states')
    .delete()
    .eq('user_id', userId)
    .eq('opportunity_id', opportunityId);
  if (error) throw error;
}

export async function listPlans(db: DbClient, userId: string): Promise<PlanRow[]> {
  const { data, error } = await db.from('plans').select('*').eq('user_id', userId).order('created_at', { ascending: false });
  if (error) throw error;
  return data;
}

export async function getPlanForOpportunity(db: DbClient, userId: string, opportunityId: string): Promise<PlanRow | null> {
  const { data, error } = await db
    .from('plans')
    .select('*')
    .eq('user_id', userId)
    .eq('opportunity_id', opportunityId)
    .maybeSingle();
  if (error) throw error;
  return data;
}

export interface PlanWithSteps {
  plan: PlanRow;
  steps: StepRow[];
  opportunity: { slug: string; title_ar: string };
}

export async function getPlanWithSteps(db: DbClient, userId: string, planId: string): Promise<PlanWithSteps | null> {
  const { data: plan, error } = await db.from('plans').select('*').eq('id', planId).eq('user_id', userId).maybeSingle();
  if (error) throw error;
  if (plan === null) return null;

  const [stepsRes, oppRes] = await Promise.all([
    db.from('plan_steps').select('*').eq('plan_id', plan.id).order('position'),
    db.from('opportunities').select('slug, title_ar').eq('id', plan.opportunity_id).maybeSingle(),
  ]);
  if (stepsRes.error) throw stepsRes.error;
  if (oppRes.error) throw oppRes.error;

  return {
    plan,
    steps: stepsRes.data,
    opportunity: oppRes.data ?? { slug: '', title_ar: 'فرصة غير متاحة' },
  };
}

/** Creates the plan then its steps; if the steps fail, the empty plan is removed (compensating action). */
export async function createPlanWithSteps(
  db: DbClient,
  userId: string,
  opportunityId: string,
  horizonDays: 14 | 30,
  steps: ReadonlyArray<PlanStepDraft>,
): Promise<string> {
  const { data: plan, error } = await db
    .from('plans')
    .insert({ user_id: userId, opportunity_id: opportunityId, horizon_days: horizonDays })
    .select('id')
    .single();
  if (error) throw error;

  const { error: stepsError } = await db.from('plan_steps').insert(
    steps.map((step) => ({
      plan_id: plan.id,
      position: step.position,
      day_from: step.dayFrom,
      day_to: step.dayTo,
      title: step.title,
      description: step.description,
    })),
  );
  if (stepsError) {
    await db.from('plans').delete().eq('id', plan.id);
    throw stepsError;
  }
  return plan.id;
}

export async function setStepDone(db: DbClient, planId: string, stepId: string, isDone: boolean): Promise<void> {
  const { error } = await db
    .from('plan_steps')
    .update({ is_done: isDone, done_at: isDone ? new Date().toISOString() : null })
    .eq('id', stepId)
    .eq('plan_id', planId);
  if (error) throw error;
}
