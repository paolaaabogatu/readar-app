import { router } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { OnboardingScreen } from '@/components/onboarding';
import { FormError, Paragraph, TextField } from '@/components/ui';
import { useAuth } from '@/context/auth-context';
import { authErrorMessage } from '@/utils/auth-errors';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Auth / Am uitat parola: cere emailul și trimite linkul de resetare (construit din componentele v8). */
export function ForgotPasswordPage() {
  const { t } = useTranslation();
  const { forgotPassword } = useAuth();
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const valid = EMAIL.test(email.trim());

  const send = async () => {
    if (!valid || busy) return;
    setError(null);
    setBusy(true);
    try {
      await forgotPassword({ email });
      setSent(true);
    } catch (e) {
      console.warn('[auth] Resetare parolă:', e);
      setError(authErrorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <OnboardingScreen
      jp="あいことば"
      kicker={t('forgot.kicker')}
      title={sent ? t('forgot.sentTitle') : t('forgot.title')}
      helper={sent ? t('forgot.sentHelper') : t('forgot.helper')}
      primary={
        sent
          ? { label: t('forgot.backToSignIn'), onPress: () => router.back() }
          : { label: t('forgot.send'), onPress: send, disabled: !valid, loading: busy }
      }
      secondary={sent ? { label: t('forgot.resend'), onPress: send } : undefined}>
      {sent ? (
        <Paragraph size="sm" tone="muted">
          {t('forgot.sentTo', { email: email.trim() })}
        </Paragraph>
      ) : (
        <TextField
          label={t('common.emailLabel')}
          value={email}
          onChangeText={setEmail}
          placeholder={t('common.emailPlaceholder')}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="email"
          textContentType="username"
          returnKeyType="send"
          onSubmitEditing={send}
        />
      )}
      <FormError message={error} className="mt-4" />
    </OnboardingScreen>
  );
}
