import Link from 'next/link';
import { requireSession } from '@/auth/session';
import { AppShell } from '@/components/AppShell';
import { listActiveOpportunities } from '@/data/catalog';
import { listPlans, listStates } from '@/data/tracking';
import { OPPORTUNITY_STATUSES } from '@/domain/types';
import { STATUS_LABELS } from '@/lib/labels';

export const dynamic = 'force-dynamic';

export default async function TrackedPage() {
  const { db, user } = await requireSession();
  const [states, plans, opportunities] = await Promise.all([listStates(db, user.id), listPlans(db, user.id), listActiveOpportunities(db)]);
  const rowById = new Map(opportunities.map((o) => [o.row.id, o.row]));
  const planByOpportunity = new Map(plans.map((p) => [p.opportunity_id, p]));
  const entries = [...states.values()];

  return (
    <AppShell title="قائمتي">
      {entries.length === 0 ? (
        <p className="rounded-lg border border-stone-200 bg-white p-6 text-center text-stone-600">
          لم تتبّع أي فرصة بعد.{' '}
          <Link href="/matches" className="underline">
            اختر من فرصك
          </Link>
          .
        </p>
      ) : (
        <div className="space-y-6">
          {OPPORTUNITY_STATUSES.map((status) => {
            const group = entries.filter((entry) => entry.status === status);
            if (group.length === 0) return null;
            return (
              <section key={status}>
                <h2 className="mb-2 text-lg font-semibold">
                  {STATUS_LABELS[status]} <span className="text-sm font-normal text-stone-500">({group.length})</span>
                </h2>
                <ul className="space-y-2">
                  {group.map((entry) => {
                    const row = rowById.get(entry.opportunity_id);
                    const plan = planByOpportunity.get(entry.opportunity_id);
                    return (
                      <li key={entry.opportunity_id} className="rounded-lg border border-stone-200 bg-white p-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          {row === undefined ? (
                            <span className="text-stone-500">فرصة لم تعد متاحة</span>
                          ) : (
                            <Link href={`/opportunities/${row.slug}`} className="font-medium hover:underline">
                              {row.title_ar}
                            </Link>
                          )}
                          {plan !== undefined && (
                            <Link href={`/plans/${plan.id}`} className="text-sm underline">
                              خطة {plan.horizon_days} يومًا
                            </Link>
                          )}
                        </div>
                        {entry.notes !== null && entry.notes.length > 0 && (
                          <p className="mt-2 whitespace-pre-wrap text-sm text-stone-600">{entry.notes}</p>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </section>
            );
          })}
        </div>
      )}
    </AppShell>
  );
}
