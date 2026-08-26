import Link from 'next/link';
import { redirect } from 'next/navigation';
import { requireSession } from '@/auth/session';
import { AppShell } from '@/components/AppShell';
import { ScoreBadge } from '@/components/ScoreBar';
import { listActiveOpportunities, listSkills } from '@/data/catalog';
import { getProfileMap, toDomainProfile } from '@/data/profile';
import { listStates } from '@/data/tracking';
import { rankOpportunities } from '@/domain/matching';
import { BLOCKER_LABELS, CAPITAL_BAND_LABELS, CATEGORY_LABELS, STATUS_LABELS } from '@/lib/labels';

export const dynamic = 'force-dynamic';

export default async function MatchesPage() {
  const { db, user } = await requireSession();
  const record = await getProfileMap(db, user.id);
  if (record === null) redirect('/onboarding');

  const [opportunities, states, skills] = await Promise.all([listActiveOpportunities(db), listStates(db, user.id), listSkills(db)]);
  const ranked = rankOpportunities(toDomainProfile(record), opportunities.map((o) => o.facts));
  const rowById = new Map(opportunities.map((o) => [o.row.id, o.row]));
  const skillName = new Map(skills.map((s) => [s.id, s.name_ar]));

  return (
    <AppShell title="فرصك مرتبة بالتقاطع مع خريطتك">
      <p className="mb-6 text-sm text-stone-600">
        الدرجة = مهارات 35% · رأس مال 15% · وقت 15% · سرعة أول إيراد 15% · مخاطر 10% · اهتمام 10%. العوائق تُعرض ولا تُخفى.{' '}
        <Link href="/onboarding" className="underline">
          عدّل خريطتك
        </Link>{' '}
        لتتغير النتائج فورًا.
      </p>

      {ranked.length === 0 ? (
        <p className="rounded-lg border border-stone-200 bg-white p-6 text-center text-stone-600">
          لا توجد فرص نشطة في الكتالوج بعد. شغّل `supabase/seed.sql` ثم أعد التحميل.
        </p>
      ) : (
        <ol className="space-y-3">
          {ranked.map((match, index) => {
            const row = rowById.get(match.opportunityId);
            if (row === undefined) return null;
            const state = states.get(row.id);
            return (
              <li key={row.id} className="rounded-lg border border-stone-200 bg-white p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs text-stone-500">
                      #{index + 1} · {CATEGORY_LABELS[row.category]}
                      {state !== undefined && <span className="ms-2 rounded-full bg-stone-900 px-2 py-0.5 text-white">{STATUS_LABELS[state.status]}</span>}
                    </p>
                    <h2 className="mt-1 text-lg font-semibold">
                      <Link href={`/opportunities/${row.slug}`} className="hover:underline">
                        {row.title_ar}
                      </Link>
                    </h2>
                  </div>
                  <ScoreBadge score={match.score} />
                </div>
                <p className="mt-2 line-clamp-2 text-sm text-stone-600">{row.summary_ar}</p>
                <p className="mt-2 text-xs text-stone-500">
                  أول إيراد ~{row.time_to_first_revenue_days} يومًا · {row.min_hours_per_week} س/أسبوع · {CAPITAL_BAND_LABELS[row.capital_band]}
                </p>
                {match.blockers.length > 0 && (
                  <ul className="mt-2 flex flex-wrap gap-1">
                    {match.blockers.map((blocker) => (
                      <li key={blocker} className="rounded-full bg-red-50 px-2 py-0.5 text-xs text-red-700">
                        {BLOCKER_LABELS[blocker]}
                      </li>
                    ))}
                  </ul>
                )}
                {match.missingRequiredSkillIds.length > 0 && (
                  <p className="mt-2 text-xs text-stone-600">
                    ينقصك: {match.missingRequiredSkillIds.map((id) => skillName.get(id) ?? id).join('، ')}
                  </p>
                )}
              </li>
            );
          })}
        </ol>
      )}
    </AppShell>
  );
}
