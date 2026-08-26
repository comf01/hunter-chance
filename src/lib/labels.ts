// Arabic display labels for enums and engine outputs (UI only — never used for logic).
import type {
  Blocker,
  CapitalBand,
  MarketScope,
  MatchBreakdown,
  OpportunityCategory,
  OpportunityStatus,
  RiskLevel,
} from '@/domain/types';

export const CAPITAL_BAND_LABELS: Readonly<Record<CapitalBand, string>> = {
  none: 'بلا رأس مال',
  micro: 'أقل من $1k',
  small: '$1k – $5k',
  medium: '$5k – $25k',
  large: 'أكثر من $25k',
};

export const RISK_LABELS: Readonly<Record<RiskLevel, string>> = {
  low: 'منخفض',
  medium: 'متوسط',
  high: 'مرتفع',
};

export const SCOPE_LABELS: Readonly<Record<MarketScope, string>> = {
  local: 'محلي',
  regional: 'إقليمي',
  global: 'عالمي',
};

export const CATEGORY_LABELS: Readonly<Record<OpportunityCategory, string>> = {
  micro_saas: 'Micro-SaaS',
  services: 'خدمات',
  content_audience: 'محتوى وجمهور',
  niche_commerce: 'تجارة متخصصة',
  ai_enabled_services: 'خدمات مدعومة بالذكاء الاصطناعي',
  local_digitization: 'رقمنة الأعمال المحلية',
  marketplace_arbitrage: 'أسواق ومنصات',
  education_products: 'منتجات تعليمية',
};

export const STATUS_LABELS: Readonly<Record<OpportunityStatus, string>> = {
  shortlisted: 'مرشحة',
  testing: 'قيد الاختبار',
  discarded: 'مستبعدة',
};

export const BLOCKER_LABELS: Readonly<Record<Blocker, string>> = {
  missing_required_skill: 'مهارة مطلوبة ناقصة',
  capital_short: 'رأس المال أقل من المطلوب بكثير',
  hours_short: 'الساعات المتاحة أقل من نصف المطلوب',
};

export const BREAKDOWN_LABELS: Readonly<Record<keyof MatchBreakdown, string>> = {
  skillFit: 'المهارات',
  capitalFit: 'رأس المال',
  timeFit: 'الوقت',
  riskFit: 'المخاطر',
  interestFit: 'الاهتمام',
  speedFit: 'سرعة أول إيراد',
};

export const SKILL_LEVEL_LABELS: ReadonlyArray<{ value: number; label: string }> = [
  { value: 0, label: 'لا' },
  { value: 1, label: '1 — مبتدئ' },
  { value: 2, label: '2 — أساسي' },
  { value: 3, label: '3 — عملي' },
  { value: 4, label: '4 — متقدم' },
  { value: 5, label: '5 — خبير' },
];
