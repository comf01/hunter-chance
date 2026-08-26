import { AuthForm } from '@/components/AuthForm';

export default function SignupPage() {
  return (
    <main className="mx-auto max-w-sm px-6 py-16">
      <h1 className="mb-1 text-2xl font-bold">إنشاء حساب</h1>
      <p className="mb-6 text-sm text-stone-600">بريد وكلمة مرور فقط. بعدها ترسم خريطتك في نحو 8 دقائق.</p>
      <AuthForm mode="signup" />
    </main>
  );
}
