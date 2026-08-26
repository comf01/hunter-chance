import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { requireSession } from '@/auth/session';
import { AppShell } from '@/components/AppShell';
import { ScoreBadge, ScoreBar } from '@/components/ScoreBar';
import { StartPlanForm } from '@/components/StartPlanForm';
import { StateForm } from '@/components/StateForm';
import { getOpportunityBySlug } from '@/data/catalog';
import { getProfileMap, toDomainProfile } from '@/data/profile';
import { getPlanForOpportunity, listStates } from '@/data/tracking';
import { scoreOpportunity } from '@/domain/matching';
import { BLOCKER_LABELS, CAPITAL_BAND_LABELS, CATEGORY_LABELS, RISK_LABELS, SCOPE_LABELS } from '@/lib/labels';

export const dynamic = 'force-dynamic';

const SLUG_PATTERN = /^[a-z0-9_]+$/;

export default async function OpportunityPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!SLUG_PATTERN.test(slug)) notFound();

  const { db, user } = await requireSession();
  const [detail, record] = await Promise.all([getOpportunityBySlug(db, slug), getProfileMap(db, user.id)]);
  if (detail === null) notFound();
  if (record === null) redirect('/onboarding');

  const [states, plan] = await Promise.all([listStates(db, user.id), getPlanForOpportunity(db, user.id, detail.row.id)]);
  const match = scoreOpportunity(toDomainProfile(record), detail.facts);
  const state = states.get(detail.row.id);
  const skillName = new Map(detail.skills.map((s) => [s.skillId, s.nameAr]));
  const { row } = detail;

  return (
    <AppShell title={row.title_ar}>
      <div className="mb-6 flex flex-wrap items-center gap-2 text-sm text-stone-600">
        <span>{CATEGORY_LABELS[row.category]}</span>
        <span>·</span>
        <span>أول إيراد ~{row.time_to_first_revenue_days} يومًا</span>
        <span>·</span>
        <span>{row.min_hours_per_week} س/أسبوع</span>
        <span>·</span>
        <span>{CAPITAL_BAND_LABELS[row.capital_band]}</span>
        <span>·</span>
        <span>مخاطر {RISK_LABELS[row.risk_level]}</span>
        <span>·</span>
        <span>سوق {SCOPE_LABELS[row.market_scope]}</span>
        <span>·</span>
        <span>صعوبة {row.difficulty}/5</span>
      </div>

      <section className="mb-6 rounded-lg border border-stone-200 bg-white p-4">
        <p className="leading-relaxed">{row.summary_ar}</p>
        <p className="mt-3 text-sm text-stone-700">
          <span className="font-medium">نموذج الإيراد:</span> {row.revenue_model_ar}
        </p>
      </section>

      <section className="mb-6 rounded-lg border border-stone-200 bg-white p-4">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-semibold">لماذا هذه الدرجة؟</h2>
          <ScoreBadge score={match.score} />
        </div>
        <ScoreBar breakdown={match.breakdown} />
        {match.blockers.length > 0 && (
          <ul className="mt-4 space-y-1 text-sm text-red-700">
            {match.blockers.map((blocker) => (
              <li key={blocker}>⚠ {BLOCKER_LABELS[blocker]}</li>
            ))}
          </ul>
        )}
        {match.missingRequiredSkillIds.length > 0 && (
          <p className="mt-2 text-sm text-stone-700">
            مطلوب وينقصك: {match.missingRequiredSkillIds.map((id) => skillName.get(id) ?? id).join('، ')}
          </p>
        )}
        {match.weakSkillIds.length > 0 && (
          <p className="mt-1 text-sm text-stone-700">
            تملكه بمستوى ضعيف: {match.weakSkillIds.map((id) => skillName.get(id) ?? id).join('، ')}
          </p>
        )}
      </section>

      <section className="mb-6 grid gap-4 sm:grid-cols-2">
        <div className="rounded-lg border border-stone-200 bg-white p-4">
          <h2 className="mb-2 font-semibold">المهارات</h2>
          <ul className="space-y-1 text-sm">
            {detail.skills.map((skill) => (
              <li key={skill.skillId} className="flex justify-between">
                <span>{skill.nameAr}</span>
                <span className="text-stone-500">{skill.isRequired ? 'مطلوبة' : 'مفيدة'} · وزن {skill.weight}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-lg border border-stone-200 bg-white p-4">
          <h2 className="mb-2 font-semibold">أدلة ومصادر</h2>
          {detail.sources.length === 0 ? (
            <p className="text-sm text-stone-500">لا مصادر مسجلة بعد.</p>
          ) : (
            <ul className="space-y-1 text-sm">
              {detail.sources.map((source) => (
                <li key={source.id}>
                  <a href={source.url} target="_blank" rel="noopener noreferrer" className="underline">
                    {source.title}
                  </a>
                  <span className="ms-1 text-xs text-stone-500">({source.source_type})</span>
                </li>
              ))}
            </ul>
          )}
          {detail.tags.length > 0 && (
            <p className="mt-3 text-xs text-stone-500">وسوم: {detail.tags.map((t) => t.nameAr).join('، ')}</p>
          )}
        </div>
      </section>

      <section className="mb-6 rounded-lg border border-stone-200 bg-white p-4">
        <h2 className="mb-3 text-lg font-semibold">خطة الاختبار المضغوطة</h2>
        {plan === null ? (
          <StartPlanForm opportunityId={row.id} slug={row.slug} />
        ) : (
          <p className="text-sm">
            لديك خطة {plan.horizon_days} يومًا لهذه الفرصة.{' '}
            <Link href={`/plans/${plan.id}`} className="font-medium underline">
              افتح الخطة
            </Link>
          </p>
        )}
      </section>

      <section className="rounded-lg border border-stone-200 bg-white p-4">
        <h2 className="mb-3 text-lg font-semibold">تتبّعها</h2>
        <StateForm opportunityId={row.id} current={state === undefined ? null : { status: state.status, notes: state.notes ?? '' }} />
      </section>
    </AppShell>
  );
}
