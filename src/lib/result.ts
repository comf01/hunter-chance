// Shape returned by every server action so forms can render loading / success / error uniformly.
export interface ActionState {
  status: 'idle' | 'success' | 'error';
  message?: string;
  fieldErrors?: Record<string, string>;
}

export const idleState: ActionState = { status: 'idle' };

export function ok(message?: string): ActionState {
  return message === undefined ? { status: 'success' } : { status: 'success', message };
}

export function fail(message: string, fieldErrors?: Record<string, string>): ActionState {
  return fieldErrors === undefined ? { status: 'error', message } : { status: 'error', message, fieldErrors };
}
