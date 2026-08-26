import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getSession } from '@/auth/session';
import { getProfileMap } from '@/data/profile';
import { ConfigError, readEnv } from '@/lib/env';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const env = readEnv();
  if (env instanceof ConfigError) return <NotConfigured missing={env.missing} />;

  const session = await getSession();
  if (session !== null) {
    const record = await getProfileMap(session.db, session.user.id);
    redirect(record === null ? '/onboarding' : '/matches');
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-2xl flex-col justify-center px-6 py-16">
      <p className="mb-2 text-sm font-medium text-stone-500">Hunter Chance</p>
      <h1 className="mb-4 text-3xl font-bold leading-tight">اختر مشروعك من تقاطع ما تملكه فعلًا مع فرص حقيقية.</h1>
      <p className="mb-8 text-stone-600">
        ترسم خريطتك المعرفية في دقائق (مهارات، وقت، رأس مال، مخاطر، اهتمامات)، فتحصل على فرص مرتبة ومفسَّرة، ثم خطة اختبار
        مضغوطة في 14 أو 30 يومًا للوصول إلى أول إيراد أو قرار واضح.
      </p>
      <div className="flex gap-3">
        <Link href="/signup" className="rounded-lg bg-stone-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-stone-700">
          ابدأ خريطتك
        </Link>
        <Link href="/login" className="rounded-lg border border-stone-300 bg-white px-5 py-2.5 text-sm font-medium hover:bg-stone-100">
          لديّ حساب
        </Link>
      </div>
    </main>
  );
}

function NotConfigured({ missing }: { missing: string[] }) {
  return (
    <main className="mx-auto max-w-2xl px-6 py-16">
      <h1 className="mb-3 text-2xl font-bold">التطبيق غير مهيأ بعد</h1>
      <p className="mb-4 text-stone-600">متغيرات البيئة التالية ناقصة. أضفها ثم أعد النشر أو التشغيل:</p>
      <ul className="mb-6 list-disc space-y-1 pe-6 font-mono text-sm" dir="ltr">
        {missing.map((name) => (
          <li key={name}>{name}</li>
        ))}
      </ul>
      <p className="text-sm text-stone-600">القيم موجودة في لوحة Supabase → Project Settings → API. انظر `.env.example` وREADME.</p>
    </main>
  );
}
