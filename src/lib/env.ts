// Environment access. Read lazily so `next build` succeeds without secrets;
// missing values surface as an explicit ConfigError at request time (never a silent crash).

export class ConfigError extends Error {
  readonly missing: string[];
  constructor(missing: string[]) {
    super(`Missing environment variables: ${missing.join(', ')}`);
    this.name = 'ConfigError';
    this.missing = missing;
  }
}

export interface AppEnv {
  supabaseUrl: string;
  supabaseAnonKey: string;
}

export function readEnv(): AppEnv | ConfigError {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? '';
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? '';
  const missing: string[] = [];
  if (supabaseUrl.length === 0) missing.push('NEXT_PUBLIC_SUPABASE_URL');
  if (supabaseAnonKey.length === 0) missing.push('NEXT_PUBLIC_SUPABASE_ANON_KEY');
  if (missing.length > 0) return new ConfigError(missing);
  return { supabaseUrl, supabaseAnonKey };
}

export function requireEnv(): AppEnv {
  const env = readEnv();
  if (env instanceof ConfigError) throw env;
  return env;
}

export function isConfigured(): boolean {
  return !(readEnv() instanceof ConfigError);
}
