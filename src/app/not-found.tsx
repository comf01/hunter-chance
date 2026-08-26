import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="mx-auto max-w-xl px-6 py-16">
      <h1 className="mb-3 text-2xl font-bold">غير موجود</h1>
      <p className="mb-6 text-stone-600">الصفحة أو الفرصة التي طلبتها غير موجودة أو لم تعد متاحة.</p>
      <Link href="/matches" className="rounded-lg bg-stone-900 px-4 py-2 text-sm font-medium text-white hover:bg-stone-700">
        عودة إلى الفرص
      </Link>
    </main>
  );
}
