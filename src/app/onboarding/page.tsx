import { requireSession } from '@/auth/session';
import { AppShell } from '@/components/AppShell';
import { OnboardingForm } from '@/components/OnboardingForm';
import { listSkills, listTags } from '@/data/catalog';
import { getProfileMap } from '@/data/profile';

export const dynamic = 'force-dynamic';

export default async function OnboardingPage() {
  const { db, user } = await requireSession();
  const [skills, tags, record] = await Promise.all([listSkills(db), listTags(db), getProfileMap(db, user.id)]);

  return (
    <AppShell title={record === null ? 'ارسم خريطتك المعرفية' : 'خريطتك المعرفية'}>
      <p className="mb-6 text-sm text-stone-600">
        كل ما هنا يُستخدم في المطابقة مباشرة: المهارات تحدد ما تستطيع تنفيذه، ورأس المال والوقت والمخاطر تحدد ما يمكنك تحمّله،
        والأفق الزمني يحدد سرعة الفرص التي تظهر لك.
      </p>
      {skills.length === 0 ? (
        <p className="rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm text-amber-800">
          قاموس المهارات فارغ — لم تُزرع بيانات الكتالوج بعد. شغّل `supabase/seed.sql` ثم أعد التحميل.
        </p>
      ) : (
        <OnboardingForm skills={skills} tags={tags} initial={record} />
      )}
    </AppShell>
  );
}
