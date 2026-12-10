import i18n from '@/i18n';

/** Traduce erorile de la Supabase / Google în mesaje scurte, pe înțelesul utilizatorului, în limba aplicației. */
export function authErrorMessage(error: unknown): string {
  const message = error instanceof Error ? error.message : String(error ?? '');
  const t = (key: string) => i18n.t(`errors.${key}`);

  if (/google sign-in unavailable/i.test(message)) return t('googleUnavailable');
  if (/invalid login credentials/i.test(message)) return t('invalidLogin');
  if (/already registered|already exists/i.test(message)) return t('alreadyRegistered');
  if (/sending confirmation email|smtp|sending.*email/i.test(message)) return t('emailSend');
  if (/email not confirmed/i.test(message)) return t('emailNotConfirmed');
  if (/password should be at least/i.test(message)) return t('passwordShort');
  if (/rate limit|too many/i.test(message)) return t('rateLimit');
  if (/network|fetch/i.test(message)) return t('network');
  if (/play services/i.test(message)) return t('playServices');

  return t('generic');
}
