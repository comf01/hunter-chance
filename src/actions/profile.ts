'use server';
// Onboarding: validate the knowledge map server-side and save it atomically.
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { requireSession } from '@/auth/session';
import { saveProfileMap } from '@/data/profile';
import { describeError, logError } from '@/lib/errors';
import { fail, type ActionState } from '@/lib/result';
import { profileFormToInput, profileMapSchema } from '@/validation/profile';
import { fieldErrorsOf } from '@/validation/tracking';

export async function saveProfileMapAction(_previous: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = profileMapSchema.safeParse(profileFormToInput(formData));
  if (!parsed.success) return fail('تحقق من الحقول المحددة.', fieldErrorsOf(parsed.error));

  // Outside try/catch: redirect() works by throwing and must not be swallowed.
  const { db } = await requireSession();

  try {
    await saveProfileMap(db, parsed.data);
  } catch (error) {
    logError('profile.save', error);
    return fail(describeError(error).userMessage);
  }

  revalidatePath('/', 'layout');
  redirect('/matches');
}
