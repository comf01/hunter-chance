import Link from 'next/link';
import { notFound } from 'next/navigation';
import { requireSession } from '@/auth/session';
import { AppShell } from '@/components/AppShell';
import { StepToggle } from '@/components/StepToggle';
import { getPlanWithSteps } from '@/data/tracking';

export const dynamic = 'force-dynamic';

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function PlanPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!UUID_PATTERN.test(id)) notFound();

  const { db, user } = await requireSession();
  const data = await getPlanWithSteps(db, user.id, id);
  if (data === null) notFound();

  const done = data.steps.filter((step) => step.is_done).length;
  const startedOn = new Date(data.plan.created_at);
  const dayNumber = Math.max(1, Math.floor((Date.now() - startedOn.getTime()) / 86_400_000) + 1);

  return (
    <AppShell title={`خطة ${data.plan.horizon_days} يومًا`}>
      <p className="mb-1 text-sm text-stone-600">
        الفرصة:{' '}
        <Link href={`/opportunities/${data.opportunity.slug}`} className="font-medium underline">
          {data.opportunity.title_ar}
        </Link>
      </p>
      <p className="mb-6 text-sm text-stone-600">
        اليوم {Math.min(dayNumber, data.plan.horizon_days)} من {data.plan.horizon_days} · أُنجز {done} من {data.steps.length} خطوات
      </p>

      {data.steps.length === 0 ? (
        <p className="rounded-lg border border-stone-200 bg-white p-6 text-center text-stone-600">هذه الخطة بلا خطوات.</p>
      ) : (
        <ol className="space-y-3">
          {data.steps.map((step) => {
            const active = !step.is_done && dayNumber >= step.day_from && dayNumber <= step.day_to;
            return (
              <li
                key={step.id}
                className={`rounded-lg border bg-white p-4 ${step.is_done ? 'border-green-300 opacity-70' : active ? 'border-stone-900' : 'border-stone-200'}`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs text-stone-500">
                      الخطوة {step.position} · الأيام {step.day_from}–{step.day_to}
                      {active && <span className="ms-2 rounded-full bg-stone-900 px-2 py-0.5 text-white">الآن</span>}
                    </p>
                    <h2 className={`mt-1 font-semibold ${step.is_done ? 'line-through' : ''}`}>{step.title}</h2>
                    <p className="mt-1 text-sm leading-relaxed text-stone-700">{step.description}</p>
                  </div>
                  <StepToggle planId={data.plan.id} stepId={step.id} isDone={step.is_done} />
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </AppShell>
  );
}
