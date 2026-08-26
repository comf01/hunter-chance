// Error mapping: technical details go to the server log, humans get a clear Arabic message.
import { ConfigError } from './env';

interface ErrorLike {
  name?: string;
  code?: string;
  status?: number;
  message?: string;
}

function asErrorLike(error: unknown): ErrorLike {
  if (typeof error === 'object' && error !== null) return error as ErrorLike;
  return { message: String(error) };
}

const POSTGRES_MESSAGES: Readonly<Record<string, string>> = {
  '23505': 'هذا السجل موجود مسبقًا.',
  '23503': 'مرجع غير صالح: العنصر المطلوب غير موجود.',
  '23514': 'قيمة خارج الحدود المسموح بها.',
  '42501': 'ليست لديك صلاحية لهذا الإجراء.',
  PGRST116: 'العنصر غير موجود.',
};

const AUTH_MESSAGES: Readonly<Record<string, string>> = {
  invalid_credentials: 'البريد أو كلمة المرور غير صحيحة.',
  user_already_exists: 'يوجد حساب بهذا البريد. سجّل الدخول بدلًا من ذلك.',
  email_exists: 'يوجد حساب بهذا البريد. سجّل الدخول بدلًا من ذلك.',
  email_not_confirmed: 'أكّد بريدك الإلكتروني أولًا عبر الرابط المرسل إليك.',
  weak_password: 'كلمة المرور ضعيفة. استخدم 8 أحرف على الأقل.',
  over_email_send_rate_limit: 'أُرسلت رسائل كثيرة لهذا البريد. انتظر قليلًا ثم أعد المحاولة.',
  over_request_rate_limit: 'محاولات كثيرة. انتظر قليلًا ثم أعد المحاولة.',
};

export function describeError(error: unknown): { userMessage: string; code: string } {
  if (error instanceof ConfigError) {
    return { userMessage: 'التطبيق غير مهيأ بعد: متغيرات البيئة ناقصة.', code: 'config' };
  }
  const e = asErrorLike(error);
  const code = e.code ?? (e.status !== undefined ? String(e.status) : 'unknown');

  const pg = POSTGRES_MESSAGES[code];
  if (pg !== undefined) return { userMessage: pg, code };
  const auth = AUTH_MESSAGES[code];
  if (auth !== undefined) return { userMessage: auth, code };

  const message = (e.message ?? '').toLowerCase();
  if (message.includes('fetch failed') || message.includes('network') || message.includes('econnrefused')) {
    return { userMessage: 'تعذر الاتصال بالخادم. تحقق من الشبكة وحاول مجددًا.', code: 'network' };
  }
  if (code === '401' || code === '403') {
    return { userMessage: 'انتهت الجلسة أو لا تملك صلاحية. سجّل الدخول مجددًا.', code };
  }
  return { userMessage: 'حدث خطأ غير متوقع. حاول مجددًا.', code };
}

export function logError(context: string, error: unknown): void {
  const e = asErrorLike(error);
  console.error(`[hunter-chance] ${context}`, {
    name: e.name,
    code: e.code,
    status: e.status,
    message: e.message,
  });
}
