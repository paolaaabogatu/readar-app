import type { User } from '@supabase/supabase-js';

/** Numele de afișat: cel ales în onboarding sau, la conturile Google, numele de acolo. */
export function displayName(user: User | null): string {
  const meta = user?.user_metadata ?? {};
  const name = [meta.name, meta.full_name, meta.given_name].find((v) => typeof v === 'string' && v.trim());
  return (name as string | undefined)?.trim() ?? user?.email?.split('@')[0] ?? '';
}
