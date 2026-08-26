import type { ActionState } from '@/lib/result';

/** Renders the outcome of a server action: nothing while idle, green on success, red on error. */
export function Notice({ state }: { state: ActionState }) {
  if (state.status === 'idle' || state.message === undefined) return null;
  const tone = state.status === 'success' ? 'border-green-300 bg-green-50 text-green-800' : 'border-red-300 bg-red-50 text-red-800';
  return (
    <p role={state.status === 'error' ? 'alert' : 'status'} className={`rounded-lg border px-3 py-2 text-sm ${tone}`}>
      {state.message}
    </p>
  );
}

export function FieldError({ message }: { message: string | undefined }) {
  if (message === undefined) return null;
  return <p className="mt-1 text-xs text-red-700">{message}</p>;
}
