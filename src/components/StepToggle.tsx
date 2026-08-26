'use client';
import { useActionState } from 'react';
import { toggleStepAction } from '@/actions/tracking';
import { idleState } from '@/lib/result';
import { Notice } from './Notice';
import { SubmitButton } from './SubmitButton';

interface Props {
  planId: string;
  stepId: string;
  isDone: boolean;
}

export function StepToggle({ planId, stepId, isDone }: Props) {
  const [state, formAction] = useActionState(toggleStepAction, idleState);
  return (
    <form action={formAction} className="flex flex-col items-end gap-1">
      <input type="hidden" name="planId" value={planId} />
      <input type="hidden" name="stepId" value={stepId} />
      <input type="hidden" name="isDone" value={isDone ? 'false' : 'true'} />
      <SubmitButton variant={isDone ? 'secondary' : 'primary'} pendingLabel="…">
        {isDone ? 'تراجع' : 'أنجزتها'}
      </SubmitButton>
      <Notice state={state} />
    </form>
  );
}
