'use client';
import Link from 'next/link';
import { useActionState } from 'react';
import { signInAction, signUpAction } from '@/auth/actions';
import { idleState } from '@/lib/result';
import { FieldError, Notice } from './Notice';
import { SubmitButton } from './SubmitButton';

interface Props {
  mode: 'login' | 'signup';
  next?: string;
}

const inputClass =
  'w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm outline-none focus:border-stone-900 focus:ring-2 focus:ring-stone-200';

export function AuthForm({ mode, next }: Props) {
  const action = mode === 'login' ? signInAction : signUpAction;
  const [state, formAction] = useActionState(action, idleState);
  const errors = state.fieldErrors ?? {};

  return (
    <form action={formAction} className="space-y-4" noValidate>
      {next !== undefined && <input type="hidden" name="next" value={next} />}

      {mode === 'signup' && (
        <div>
          <label htmlFor="displayName" className="mb-1 block text-sm font-medium">
            الاسم
          </label>
          <input id="displayName" name="displayName" type="text" autoComplete="name" required maxLength={80} className={inputClass} />
          <FieldError message={errors['displayName']} />
        </div>
      )}

      <div>
        <label htmlFor="email" className="mb-1 block text-sm font-medium">
          البريد الإلكتروني
        </label>
        <input id="email" name="email" type="email" autoComplete="email" required dir="ltr" className={inputClass} />
        <FieldError message={errors['email']} />
      </div>

      <div>
        <label htmlFor="password" className="mb-1 block text-sm font-medium">
          كلمة المرور
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
          required
          minLength={8}
          dir="ltr"
          className={inputClass}
        />
        <FieldError message={errors['password']} />
      </div>

      <Notice state={state} />

      <SubmitButton className="w-full" pendingLabel={mode === 'login' ? 'جارٍ الدخول…' : 'جارٍ إنشاء الحساب…'}>
        {mode === 'login' ? 'دخول' : 'إنشاء حساب'}
      </SubmitButton>

      <p className="text-center text-sm text-stone-600">
        {mode === 'login' ? (
          <>
            ليس لديك حساب؟{' '}
            <Link href="/signup" className="font-medium text-stone-900 underline">
              أنشئ حسابًا
            </Link>
          </>
        ) : (
          <>
            لديك حساب؟{' '}
            <Link href="/login" className="font-medium text-stone-900 underline">
              سجّل الدخول
            </Link>
          </>
        )}
      </p>
    </form>
  );
}
