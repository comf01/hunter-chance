'use client';
import { useActionState } from 'react';
import { removeStateAction, saveStateAction } from '@/actions/tracking';
import { OPPORTUNITY_STATUSES, type OpportunityStatus } from '@/domain/types';
import { STATUS_LABELS } from '@/lib/labels';
import { idleState } from '@/lib/result';
import { FieldError, Notice } from './Notice';
import { SubmitButton } from './SubmitButton';

interface Props {
  opportunityId: string;
  current: { status: OpportunityStatus; notes: string } | null;
}

export function StateForm({ opportunityId, current }: Props) {
  const [saveState, saveAction] = useActionState(saveStateAction, idleState);
  const [removeState, removeAction] = useActionState(removeStateAction, idleState);
  const errors = saveState.fieldErrors ?? {};

  return (
    <div className="space-y-3">
      <form action={saveAction} className="space-y-3" noValidate>
        <input type="hidden" name="opportunityId" value={opportunityId} />
        <div>
          <label htmlFor="status" className="mb-1 block text-sm font-medium">حالتها عندك</label>
          <select id="status" name="status" defaultValue={current?.status ?? 'shortlisted'} className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm">
            {OPPORTUNITY_STATUSES.map((status) => (
              <option key={status} value={status}>{STATUS_LABELS[status]}</option>
            ))}
          </select>
          <FieldError message={errors['status']} />
        </div>
        <div>
          <label htmlFor="notes" className="mb-1 block text-sm font-medium">ملاحظاتك</label>
          <textarea id="notes" name="notes" rows={3} maxLength={2000} defaultValue={current?.notes ?? ''} className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm" />
          <FieldError message={errors['notes']} />
        </div>
        <Notice state={saveState} />
        <SubmitButton pendingLabel="جارٍ الحفظ…">حفظ</SubmitButton>
      </form>

      {current !== null && (
        <form action={removeAction}>
          <input type="hidden" name="opportunityId" value={opportunityId} />
          <Notice state={removeState} />
          <SubmitButton variant="danger" pendingLabel="جارٍ الإزالة…">إزالة من قائمتي</SubmitButton>
        </form>
      )}
    </div>
  );
}
