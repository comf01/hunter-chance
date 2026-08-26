import Link from 'next/link';
import type { ReactNode } from 'react';
import { signOutAction } from '@/auth/actions';

const NAV = [
  { href: '/matches', label: 'الفرص' },
  { href: '/tracked', label: 'قائمتي' },
  { href: '/onboarding', label: 'خريطتي' },
] as const;

/** Shell for signed-in pages: top navigation + sign-out. Pages themselves enforce the session. */
export function AppShell({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="mx-auto max-w-3xl px-4 pb-16">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-200 py-4">
        <Link href="/matches" className="text-lg font-bold">
          Hunter Chance
        </Link>
        <nav className="flex items-center gap-4 text-sm">
          {NAV.map((item) => (
            <Link key={item.href} href={item.href} className="text-stone-700 hover:text-stone-900">
              {item.label}
            </Link>
          ))}
          <form action={signOutAction}>
            <button type="submit" className="text-stone-500 hover:text-stone-900">
              خروج
            </button>
          </form>
        </nav>
      </header>
      <main className="py-6">
        <h1 className="mb-6 text-2xl font-bold">{title}</h1>
        {children}
      </main>
    </div>
  );
}
