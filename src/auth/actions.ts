'use server';
// Auth server actions: sign up / sign in / sign out. Validation happens here, never only in the browser.
import { redirect } from 'next/navigation';
import { createClient } from '@/data/supabase-server';
import { describeError, logError } from '@/lib/errors';
import { fail, ok, type ActionState } from '@/lib/result';
import { signInSchema, signUpSchema } from '@/validation/auth';
import { fieldErrorsOf } from '@/validation/tracking';

export async function signUpAction(_previous: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = signUpSchema.safeParse({
    email: formData.get('email'),
    password: formData.get('password'),
    displayName: formData.get('displayName'),
  });
  if (!parsed.success) return fail('تحقق من الحقول المحددة.', fieldErrorsOf(parsed.error));

  let needsEmailConfirmation = false;
  try {
    const db = await createClient();
    const { data, error } = await db.auth.signUp({
      email: parsed.data.email,
      password: parsed.data.password,
      options: { data: { display_name: parsed.data.displayName } },
    });
    if (error) {
      logError('auth.signUp', error);
      return fail(describeError(error).userMessage);
    }
    needsEmailConfirmation = data.session === null;
  } catch (error) {
    logError('auth.signUp', error);
    return fail(describeError(error).userMessage);
  }

  if (needsEmailConfirmation) {
    return ok('أرسلنا رابط تأكيد إلى بريدك. افتحه ثم سجّل الدخول.');
  }
  redirect('/onboarding');
}

export async function signInAction(_previous: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = signInSchema.safeParse({
    email: formData.get('email'),
    password: formData.get('password'),
  });
  if (!parsed.success) return fail('تحقق من الحقول المحددة.', fieldErrorsOf(parsed.error));

  try {
    const db = await createClient();
    const { error } = await db.auth.signInWithPassword({
      email: parsed.data.email,
      password: parsed.data.password,
    });
    if (error) {
      logError('auth.signIn', error);
      return fail(describeError(error).userMessage);
    }
  } catch (error) {
    logError('auth.signIn', error);
    return fail(describeError(error).userMessage);
  }

  const next = formData.get('next');
  redirect(typeof next === 'string' && next.startsWith('/') && !next.startsWith('//') ? next : '/');
}

export async function signOutAction(): Promise<void> {
  try {
    const db = await createClient();
    await db.auth.signOut();
  } catch (error) {
    logError('auth.signOut', error);
  }
  redirect('/login');
}
