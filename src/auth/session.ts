// Session helpers for Server Components and Server Actions.
import type { User } from '@supabase/supabase-js';
import { redirect } from 'next/navigation';
import { createClient, type DbClient } from '@/data/supabase-server';

export interface Session {
  db: DbClient;
  user: User;
}

/** Verified against Supabase Auth (not just the cookie). Returns null when signed out. */
export async function getSession(): Promise<Session | null> {
  const db = await createClient();
  const { data, error } = await db.auth.getUser();
  if (error || data.user === null) return null;
  return { db, user: data.user };
}

/** Redirects to /login when there is no verified user. */
export async function requireSession(): Promise<Session> {
  const session = await getSession();
  if (session === null) redirect('/login');
  return session;
}
