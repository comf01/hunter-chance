import type { MatchBreakdown } from '@/domain/types';
import { BREAKDOWN_LABELS } from '@/lib/labels';

/** Explains a score: one bar per component, so the user sees *why* a match is strong or weak. */
export function ScoreBar({ breakdown }: { breakdown: MatchBreakdown }) {
  const keys = Object.keys(BREAKDOWN_LABELS) as Array<keyof MatchBreakdown>;
  return (
    <dl className="space-y-2">
      {keys.map((key) => {
        const value = Math.round(breakdown[key] * 100);
        return (
          <div key={key} className="grid grid-cols-[7rem_1fr_3rem] items-center gap-2 text-sm">
            <dt className="text-stone-600">{BREAKDOWN_LABELS[key]}</dt>
            <dd className="h-2 overflow-hidden rounded-full bg-stone-200">
              <div className="h-full rounded-full bg-stone-900" style={{ width: `${value}%` }} />
            </dd>
            <dd className="text-end tabular-nums text-stone-700">{value}%</dd>
          </div>
        );
      })}
    </dl>
  );
}

export function ScoreBadge({ score }: { score: number }) {
  const tone = score >= 75 ? 'bg-green-100 text-green-800' : score >= 50 ? 'bg-amber-100 text-amber-800' : 'bg-stone-200 text-stone-700';
  return <span className={`rounded-full px-2.5 py-1 text-sm font-semibold tabular-nums ${tone}`}>{score}%</span>;
}
