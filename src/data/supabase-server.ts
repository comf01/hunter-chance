// Server-side Supabase client bound to the request cookies (App Router pattern from @supabase/ssr).
// Uses the anon key only: every query runs under the signed-in user's RLS policies.
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { requireEnv } from '@/lib/env';
import type { Database } from './database.types';

export async function createClient() {
  const env = requireEnv();
  const cookieStore = await cookies();

  return createServerClient<Database>(env.supabaseUrl, env.supabaseAnonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          for (const { name, value, options } of cookiesToSet) {
            cookieStore.set(name, value, options);
          }
        } catch {
          // Called from a Server Component: cookies are read-only there.
          // The middleware refreshes the session, so this is safe to ignore.
        }
      },
    },
  });
}

export type DbClient = Awaited<ReturnType<typeof createClient>>;
