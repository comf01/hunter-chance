'use client';
import { useActionState } from 'react';
import { startPlanAction } from '@/actions/tracking';
import { PLAN_HORIZONS } from '@/domain/types';
import { idleState } from '@/lib/result';
import { Notice } from './Notice';
import { SubmitButton } from './SubmitButton';

interface Props {
  opportunityId: string;
  slug: string;
}

export function StartPlanForm({ opportunityId, slug }: Props) {
  const [state, formAction] = useActionState(startPlanAction, idleState);

  return (
    <form action={formAction} className="space-y-3" noValidate>
      <input type="hidden" name="opportunityId" value={opportunityId} />
      <input type="hidden" name="slug" value={slug} />
      <fieldset>
        <legend className="mb-2 text-sm font-medium">أفق الاختبار</legend>
        <div className="flex gap-4">
          {PLAN_HORIZONS.map((days, index) => (
            <label key={days} className="flex items-center gap-2 text-sm">
              <input type="radio" name="horizonDays" value={days} defaultChecked={index === 0} />
              {days} يومًا
            </label>
          ))}
        </div>
      </fieldset>
      <Notice state={state} />
      <SubmitButton pendingLabel="جارٍ توليد الخطة…">ابدأ الاختبار — ولّد الخطة المضغوطة</SubmitButton>
    </form>
  );
}
