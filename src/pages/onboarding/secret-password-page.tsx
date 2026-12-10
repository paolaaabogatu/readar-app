import { router } from 'expo-router';
import { useRef, useState, type ComponentRef } from 'react';
import { TextInput, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { OnboardingScreen } from '@/components/onboarding';
import { ChecklistItem, FormError, TextField } from '@/components/ui';
import { useAuth } from '@/context/auth-context';
import { useOnboarding } from '@/context/onboarding-context';
import { authErrorMessage } from '@/utils/auth-errors';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Onboarding / 04 Parolă (Figma v8): pasul 3 din 4. */
export function SecretPasswordPage() {
  const { t } = useTranslation();
  const { name, email, update } = useOnboarding();
  const { signUpWithEmail } = useAuth();
  const [password, setPassword] = useState('');
  const [emailTouched, setEmailTouched] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const passwordRef = useRef<ComponentRef<typeof TextInput>>(null);

  const emailValid = EMAIL.test(email.trim());
  const hasLength = password.length >= 8;
  const hasDigit = /\d/.test(password);
  const valid = emailValid && hasLength && hasDigit;

  // Aici se creează contul în Supabase (cu prenumele de la pasul 1)
  const next = async () => {
    if (!valid || busy) return;
    setError(null);
    setBusy(true);
    try {
      const { needsConfirmation } = await signUpWithEmail(email, password, { name: name.trim() || undefined });
      console.log('[auth] Cont nou creat', { needsConfirmation });
      update({ needsConfirmation });
      router.push('/onboarding/what-you-like');
    } catch (e) {
      console.warn('[auth] Cont nou:', e);
      setError(authErrorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <OnboardingScreen
      step={3}
      total={4}
      jp="あいことば"
      kicker={t('onboarding.password.kicker')}
      title={t('onboarding.password.title')}
      helper={t('onboarding.password.helper')}
      primary={{ label: t('onboarding.password.create'), onPress: next, disabled: !valid, loading: busy }}>
      <TextField
        label={t('common.emailLabel')}
        value={email}
        onChangeText={(text) => update({ email: text })}
        onBlur={() => setEmailTouched(true)}
        error={emailTouched && email.length > 0 && !emailValid ? t('onboarding.password.emailInvalid') : undefined}
        placeholder={t('common.emailPlaceholder')}
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="email"
        textContentType="emailAddress"
        returnKeyType="next"
        submitBehavior="submit"
        onSubmitEditing={() => passwordRef.current?.focus()}
      />

      <TextField
        ref={passwordRef}
        label={t('common.passwordLabel')}
        value={password}
        onChangeText={setPassword}
        secureToggle
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="new-password"
        textContentType="newPassword"
        passwordRules="minlength: 8; required: digit;"
        returnKeyType="done"
        onSubmitEditing={next}
        className="mt-4"
      />

      <View className="mt-6 gap-2">
        <ChecklistItem label={t('common.rule8')} done={hasLength} />
        <ChecklistItem label={t('common.ruleDigit')} done={hasDigit} />
      </View>

      <FormError message={error} className="mt-4" />
    </OnboardingScreen>
  );
}
