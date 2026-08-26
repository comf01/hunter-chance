'use client';
import { useActionState } from 'react';
import { saveProfileMapAction } from '@/actions/profile';
import type { SkillRow, TagRow } from '@/data/catalog';
import type { ProfileMapRecord } from '@/data/profile';
import { CAPITAL_BANDS, MARKET_SCOPES, RISK_LEVELS } from '@/domain/types';
import { CAPITAL_BAND_LABELS, RISK_LABELS, SCOPE_LABELS, SKILL_LEVEL_LABELS } from '@/lib/labels';
import { idleState } from '@/lib/result';
import { FieldError, Notice } from './Notice';
import { SubmitButton } from './SubmitButton';

interface Props {
  skills: SkillRow[];
  tags: TagRow[];
  initial: ProfileMapRecord | null;
}

const SKILL_CATEGORY_LABELS: Record<string, string> = {
  tech: 'تقنية',
  design: 'تصميم',
  marketing: 'تسويق',
  sales: 'مبيعات',
  content: 'محتوى',
  ops: 'تشغيل',
  finance: 'مالية',
  domain: 'خبرة مجال',
  language: 'لغات',
  network: 'شبكة علاقات',
};

const inputClass =
  'w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm outline-none focus:border-stone-900 focus:ring-2 focus:ring-stone-200';
const labelClass = 'mb-1 block text-sm font-medium';

export function OnboardingForm({ skills, tags, initial }: Props) {
  const [state, formAction] = useActionState(saveProfileMapAction, idleState);
  const errors = state.fieldErrors ?? {};
  const levelOf = new Map(initial?.skills.map((s) => [s.skill_id, s.level]) ?? []);
  const chosenTags = new Set(initial?.interestTagIds ?? []);

  const grouped = new Map<string, SkillRow[]>();
  for (const skill of skills) {
    const bucket = grouped.get(skill.category) ?? [];
    bucket.push(skill);
    grouped.set(skill.category, bucket);
  }

  return (
    <form action={formAction} className="space-y-8" noValidate>
      <section className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="displayName" className={labelClass}>الاسم</label>
          <input id="displayName" name="displayName" defaultValue={initial?.profile.display_name ?? ''} required maxLength={80} className={inputClass} />
          <FieldError message={errors['displayName']} />
        </div>
        <div>
          <label htmlFor="countryCode" className={labelClass}>رمز البلد (حرفان، مثل SA)</label>
          <input id="countryCode" name="countryCode" defaultValue={initial?.profile.country_code ?? ''} required maxLength={2} dir="ltr" className={inputClass} />
          <FieldError message={errors['countryCode']} />
        </div>
        <div>
          <label htmlFor="capitalBand" className={labelClass}>رأس المال المتاح للتجربة</label>
          <select id="capitalBand" name="capitalBand" defaultValue={initial?.map.capital_band ?? 'none'} className={inputClass}>
            {CAPITAL_BANDS.map((band) => (
              <option key={band} value={band}>{CAPITAL_BAND_LABELS[band]}</option>
            ))}
          </select>
          <FieldError message={errors['capitalBand']} />
        </div>
        <div>
          <label htmlFor="hoursPerWeek" className={labelClass}>ساعات متاحة أسبوعيًا</label>
          <input id="hoursPerWeek" name="hoursPerWeek" type="number" min={1} max={80} defaultValue={initial?.map.hours_per_week ?? 10} required className={inputClass} />
          <FieldError message={errors['hoursPerWeek']} />
        </div>
        <div>
          <label htmlFor="riskTolerance" className={labelClass}>تحمّل المخاطر</label>
          <select id="riskTolerance" name="riskTolerance" defaultValue={initial?.map.risk_tolerance ?? 'medium'} className={inputClass}>
            {RISK_LEVELS.map((level) => (
              <option key={level} value={level}>{RISK_LABELS[level]}</option>
            ))}
          </select>
          <FieldError message={errors['riskTolerance']} />
        </div>
        <div>
          <label htmlFor="horizonMonths" className={labelClass}>الأفق الزمني لأول إيراد (أشهر)</label>
          <input id="horizonMonths" name="horizonMonths" type="number" min={1} max={24} defaultValue={initial?.map.horizon_months ?? 3} required className={inputClass} />
          <FieldError message={errors['horizonMonths']} />
        </div>
        <div>
          <label htmlFor="targetMonthlyIncomeUsd" className={labelClass}>الدخل الشهري المستهدف (USD)</label>
          <input id="targetMonthlyIncomeUsd" name="targetMonthlyIncomeUsd" type="number" min={0} max={1000000} step={100} defaultValue={initial?.map.target_monthly_income_usd ?? 1000} required className={inputClass} />
          <FieldError message={errors['targetMonthlyIncomeUsd']} />
        </div>
        <div>
          <label htmlFor="marketScope" className={labelClass}>السوق الذي تستطيع الوصول إليه</label>
          <select id="marketScope" name="marketScope" defaultValue={initial?.map.market_scope ?? 'regional'} className={inputClass}>
            {MARKET_SCOPES.map((scope) => (
              <option key={scope} value={scope}>{SCOPE_LABELS[scope]}</option>
            ))}
          </select>
          <FieldError message={errors['marketScope']} />
        </div>
      </section>

      <section>
        <h2 className="mb-1 text-lg font-semibold">مهاراتك</h2>
        <p className="mb-3 text-sm text-stone-600">قيّم ما تملكه فعلًا الآن، لا ما تنوي تعلّمه. اترك «لا» لما لا تملكه.</p>
        <FieldError message={errors['skills']} />
        <div className="space-y-4">
          {[...grouped.entries()].map(([category, items]) => (
            <fieldset key={category} className="rounded-lg border border-stone-200 p-3">
              <legend className="px-1 text-sm font-medium text-stone-700">{SKILL_CATEGORY_LABELS[category] ?? category}</legend>
              <div className="grid gap-2 sm:grid-cols-2">
                {items.map((skill) => (
                  <label key={skill.id} className="flex items-center justify-between gap-2 text-sm">
                    <span>{skill.name_ar}</span>
                    <select name={`skill_${skill.id}`} defaultValue={levelOf.get(skill.id) ?? 0} className="rounded-md border border-stone-300 bg-white px-2 py-1 text-xs">
                      {SKILL_LEVEL_LABELS.map((option) => (
                        <option key={option.value} value={option.value}>{option.label}</option>
                      ))}
                    </select>
                  </label>
                ))}
              </div>
            </fieldset>
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-1 text-lg font-semibold">اهتماماتك</h2>
        <p className="mb-3 text-sm text-stone-600">إشارة ناعمة في المطابقة؛ اختر ما يهمّك فعلًا.</p>
        <FieldError message={errors['interestTagIds']} />
        <div className="flex flex-wrap gap-2">
          {tags.map((tag) => (
            <label key={tag.id} className="flex cursor-pointer items-center gap-1 rounded-full border border-stone-300 bg-white px-3 py-1 text-sm has-[:checked]:border-stone-900 has-[:checked]:bg-stone-900 has-[:checked]:text-white">
              <input type="checkbox" name={`interest_${tag.id}`} defaultChecked={chosenTags.has(tag.id)} className="sr-only" />
              {tag.name_ar}
            </label>
          ))}
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="goals" className={labelClass}>هدفك من المشروع (اختياري)</label>
          <textarea id="goals" name="goals" rows={3} maxLength={1000} defaultValue={initial?.map.goals ?? ''} className={inputClass} />
          <FieldError message={errors['goals']} />
        </div>
        <div>
          <label htmlFor="constraintsNote" className={labelClass}>قيود يجب مراعاتها (اختياري)</label>
          <textarea id="constraintsNote" name="constraintsNote" rows={3} maxLength={1000} defaultValue={initial?.map.constraints_note ?? ''} className={inputClass} />
          <FieldError message={errors['constraintsNote']} />
        </div>
      </section>

      <Notice state={state} />
      <SubmitButton pendingLabel="جارٍ الحفظ…">{initial ? 'حفظ التعديلات وإعادة المطابقة' : 'احفظ خريطتي وأظهر الفرص'}</SubmitButton>
    </form>
  );
}
