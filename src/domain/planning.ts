// Compressed validation plan — template-based, parameterised by category, horizon and skill gaps.
// Output respects plan_steps DB constraints: day 1..30, position 1..60, title ≤120, description ≤1000.
import type { OpportunityCategory, PlanHorizon, PlanStepDraft } from './types';

export interface PlanInput {
  category: OpportunityCategory;
  horizonDays: PlanHorizon;
  timeToFirstRevenueDays: number;
  /** display names of required skills the user is missing (already resolved to names) */
  missingSkillNames: ReadonlyArray<string>;
}

interface CategoryScript {
  build: string;
  outreach: string;
  revenue: string;
}

const SCRIPTS: Readonly<Record<OpportunityCategory, CategoryScript>> = {
  services: {
    build: 'صفحة عرض واحدة (المشكلة، النتيجة، السعر) + عيّنة عمل حقيقية أو دراسة حالة قصيرة.',
    outreach: 'تواصل مباشر مخصص مع 20 عميلًا محتملًا؛ اعرض تجربة مصغرة مدفوعة بسعر منخفض.',
    revenue: 'أغلق أول عميل مدفوع وسلّم النتيجة في الوقت؛ اطلب شهادة أو إحالة.',
  },
  ai_enabled_services: {
    build: 'سير عمل واحد مؤتمت من طرف لطرف على مثال حقيقي + صفحة عرض تشرح النتيجة لا التقنية.',
    outreach: 'عرض توضيحي مباشر (10 دقائق) لـ20 عميلًا محتملًا مع مثال من مجالهم.',
    revenue: 'أول تنفيذ مدفوع بنطاق ضيق ومحدد؛ وثّق الوقت الموفَّر كأثر قابل للقياس.',
  },
  local_digitization: {
    build: 'قالب جاهز قابل للتكرار خلال ساعات + قائمة 30 نشاطًا محليًا مرشحًا.',
    outreach: 'زيارات أو اتصالات مباشرة لـ20 نشاطًا؛ اعرض تركيبًا تجريبيًا سريعًا.',
    revenue: 'أول عميل مدفوع بالتركيب + اشتراك صيانة شهري بسيط.',
  },
  micro_saas: {
    build: 'صفحة انتظار بوعد واحد واضح + 5 مقابلات مع أصحاب المشكلة قبل كتابة أي كود إضافي.',
    outreach: 'أوصل الصفحة إلى 20 مستخدمًا محتملًا في مجتمعاتهم؛ اجمع نية الدفع لا الإعجاب.',
    revenue: 'بيع مسبق أو اشتراك مبكر من 3 مستخدمين على الأقل قبل بناء النسخة الكاملة.',
  },
  content_audience: {
    build: 'حدد الجمهور والزاوية في سطر واحد + أنتج أول 10 قطع محتوى دفعة واحدة.',
    outreach: 'انشر بإيقاع ثابت، قِس الاحتفاظ والتفاعل، وابنِ قائمة بريد من اليوم الأول.',
    revenue: 'أول عرض للجمهور (منتج رقمي، رعاية، أو خدمة) وقياس التحويل.',
  },
  niche_commerce: {
    build: '3–5 منتجات تجريبية + صفحة بيع واحدة + تسعير يغطي الهامش والشحن.',
    outreach: 'حملة صغيرة محددة الميزانية أو بيع مباشر في مجتمع النيش لأول 10 طلبات.',
    revenue: 'حقق أول 10 طلبات؛ اقرأ الهامش الفعلي والمرتجعات قبل التوسع.',
  },
  marketplace_arbitrage: {
    build: 'قائمة منتجات/مصادر مؤكدة بالتكلفة الكاملة + أول قوائم بيع على المنصة.',
    outreach: 'حسّن العناوين والصور، واستهدف أول 10 عمليات بيع بأقل إنفاق.',
    revenue: 'أول دفعة مبيعات مؤكدة؛ احسب الربح الصافي بعد الرسوم والشحن.',
  },
  education_products: {
    build: 'مخطط الدورة/المجتمع بمخرجات واضحة + صفحة تسجيل بسعر تأسيسي.',
    outreach: 'ادعُ 20 شخصًا مناسبًا مباشرة؛ اجمع حجوزات مسبقة قبل إنتاج المحتوى الكامل.',
    revenue: 'أول 10 حجوزات مدفوعة أو قرار بتعديل العرض بناءً على الاعتراضات.',
  },
};

const clamp = (n: number, min: number, max: number): number => Math.min(max, Math.max(min, n));
const truncate = (text: string, max: number): string => (text.length <= max ? text : `${text.slice(0, max - 1)}…`);

export function generatePlanSteps(input: PlanInput): PlanStepDraft[] {
  const horizon = input.horizonDays;
  const day = (fraction: number): number => clamp(Math.ceil(fraction * horizon), 1, horizon);
  const b1 = day(0.15);
  const b2 = day(0.4);
  const b3 = day(0.75);
  const script = SCRIPTS[input.category];

  const steps: Array<Omit<PlanStepDraft, 'position'>> = [];

  steps.push({
    dayFrom: 1,
    dayTo: b1,
    title: 'ثبّت العرض في جملة واحدة',
    description:
      `لمن؟ ما المشكلة؟ ما النتيجة خلال أسبوعين؟ وبأي سعر؟ ` +
      `متوسط الوصول لأول إيراد في هذه الفرصة نحو ${input.timeToFirstRevenueDays} يومًا؛ هذه الخطة تضغط الاختبار في ${horizon} يومًا، ` +
      `فاختر أضيق نسخة من العرض يمكن بيعها.`,
  });

  steps.push({ dayFrom: b1, dayTo: b2, title: 'ابنِ الحد الأدنى القابل للبيع', description: script.build });

  if (input.missingSkillNames.length > 0) {
    const names = input.missingSkillNames.slice(0, 5).join('، ');
    steps.push({
      dayFrom: b1,
      dayTo: b2,
      title: 'سدّ الفجوة بأصغر قدر ممكن',
      description:
        `المهارات المطلوبة الناقصة: ${names}. لا تتعلمها كاملة الآن: تعلّم الجزء اللازم لتسليم أول نتيجة، ` +
        `أو استعن بشريك/مستقل لهذا الجزء تحديدًا، أو ضيّق العرض ليتجاوزها.`,
    });
  }

  steps.push({ dayFrom: b2, dayTo: b3, title: 'الوصول إلى 20 عميلًا محتملًا', description: script.outreach });

  steps.push({ dayFrom: b3, dayTo: horizon, title: 'أول إيراد', description: script.revenue });

  steps.push({
    dayFrom: horizon,
    dayTo: horizon,
    title: 'قرار: استمر / عدّل / أوقف',
    description:
      'الأرقام التي تحسم: عدد المحادثات الفعلية، عدد العروض المقدمة، أول دفعة. ' +
      'إيراد أو نية دفع واضحة → استمر ووسّع. اعتراضات متكررة على نقطة واحدة → عدّل العرض وأعد الاختبار. ' +
      'لا اهتمام بعد 20 محادثة حقيقية → أوقف وانتقل للفرصة التالية في قائمتك.',
  });

  return steps.map((step, index) => ({
    position: index + 1,
    dayFrom: clamp(step.dayFrom, 1, 30),
    dayTo: clamp(Math.max(step.dayTo, step.dayFrom), 1, 30),
    title: truncate(step.title, 120),
    description: truncate(step.description, 1000),
  }));
}
