/** Shown during server-side navigation while a page's data loads. */
export default function Loading() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10" aria-busy="true" aria-live="polite">
      <div className="mb-6 h-7 w-48 animate-pulse rounded bg-stone-200" />
      <div className="space-y-3">
        <div className="h-20 animate-pulse rounded-lg bg-stone-200" />
        <div className="h-20 animate-pulse rounded-lg bg-stone-200" />
        <div className="h-20 animate-pulse rounded-lg bg-stone-200" />
      </div>
      <p className="mt-4 text-sm text-stone-500">جارٍ التحميل…</p>
    </div>
  );
}
