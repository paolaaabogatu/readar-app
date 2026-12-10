import { supabase } from '@/utils/supabase';

export type AuthLinkResult =
  | { kind: 'none' } // linkul nu e de la Supabase
  | { kind: 'session'; type: string | null } // sesiune creată (type: 'signup', 'recovery' etc.)
  | { kind: 'error'; code: string | null; message: string }; // link expirat sau folosit deja

/**
 * Citește linkul cu care s-a deschis aplicația din emailurile Supabase
 * (confirmare cont, resetare parolă) și creează sesiunea din tokenurile lui.
 *
 * readarapp://reset-password#access_token=…&refresh_token=…&type=recovery
 * readarapp://reset-password#error=access_denied&error_code=otp_expired&error_description=…
 */
export async function createSessionFromUrl(url: string): Promise<AuthLinkResult> {
  // Tokenurile vin după # (uneori după ?): le citim din ambele
  const hash = url.includes('#') ? url.split('#')[1] : '';
  const query = url.includes('?') ? url.split('?')[1].split('#')[0] : '';
  const params = new URLSearchParams(`${query}&${hash}`);

  const error = params.get('error_description') ?? params.get('error');
  if (error) return { kind: 'error', code: params.get('error_code'), message: error.replace(/\+/g, ' ') };

  const access_token = params.get('access_token');
  const refresh_token = params.get('refresh_token');
  if (!access_token || !refresh_token) return { kind: 'none' };

  const { error: sessionError } = await supabase.auth.setSession({ access_token, refresh_token });
  if (sessionError) return { kind: 'error', code: null, message: sessionError.message };

  return { kind: 'session', type: params.get('type') };
}
