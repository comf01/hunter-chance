import { z } from 'zod';

export const emailSchema = z.string().trim().toLowerCase().email('بريد إلكتروني غير صالح').max(254);
export const passwordSchema = z.string().min(8, 'كلمة المرور 8 أحرف على الأقل').max(72, 'كلمة المرور طويلة جدًا');

export const signUpSchema = z.object({
  email: emailSchema,
  password: passwordSchema,
  displayName: z.string().trim().min(1, 'الاسم مطلوب').max(80, 'الاسم طويل جدًا'),
});

export const signInSchema = z.object({
  email: emailSchema,
  password: passwordSchema,
});

export type SignUpInput = z.infer<typeof signUpSchema>;
export type SignInInput = z.infer<typeof signInSchema>;
