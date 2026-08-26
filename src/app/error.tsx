'use client';
import { useEffect } from 'react';

/** Route-level error boundary: the user never sees a blank screen; the digest goes to the server log. */
export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error('[hunter-chance] route error', { message: error.message, digest: error.digest });
  }, [error]);

  const notConfigured = error.message.includes('Missing environment variables');

  return (
    <main className="mx-auto max-w-xl px-6 py-16">
      <h1 className="mb-3 text-2xl font-bold">{notConfigured ? 'التطبيق غير مهيأ' : 'حدث خطأ غير متوقع'}</h1>
      <p className="mb-6 text-stone-600">
        {notConfigured
          ? 'متغيرات البيئة ناقصة. راجع .env.example وأضف قيم Supabase ثم أعد التشغيل.'
          : 'لم نتمكن من إكمال الطلب. حاول مجددًا، وإن تكرر الخطأ فالمشكلة عندنا لا عندك.'}
      </p>
      {error.digest !== undefined && (
        <p className="mb-6 font-mono text-xs text-stone-400" dir="ltr">
          ref: {error.digest}
        </p>
      )}
      <button type="button" onClick={reset} className="rounded-lg bg-stone-900 px-4 py-2 text-sm font-medium text-white hover:bg-stone-700">
        أعد المحاولة
      </button>
    </main>
  );
}
