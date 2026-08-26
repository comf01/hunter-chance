import { AuthForm } from '@/components/AuthForm';

export default async function LoginPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  const nextParam = params['next'];
  const next = typeof nextParam === 'string' && nextParam.startsWith('/') && !nextParam.startsWith('//') ? nextParam : undefined;

  return (
    <main className="mx-auto max-w-sm px-6 py-16">
      <h1 className="mb-1 text-2xl font-bold">تسجيل الدخول</h1>
      <p className="mb-6 text-sm text-stone-600">عد إلى فرصك وخططك.</p>
      <AuthForm mode="login" next={next} />
    </main>
  );
}
