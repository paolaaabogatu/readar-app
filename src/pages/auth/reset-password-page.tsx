import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { OnboardingScreen } from '@/components/onboarding';
import { ChecklistItem, FormError, TextField } from '@/components/ui';
import { useAuth } from '@/context/auth-context';
import { useThemeColors } from '@/theme/colors';
import { authErrorMessage } from '@/utils/auth-errors';

/**
 * Auth / Parolă nouă: se deschide din linkul din emailul de resetare (readarapp://reset-password).
 * AuthProvider creează sesiunea din link; aici utilizatorul alege parola nouă.
 */
export function ResetPasswordPage() {
  const { t } = useTranslation();
  const { session, linkError, clearLinkError, updatePassword } = useAuth();
  const c = useThemeColors();
  // Din Setări cont → Parolă: după salvare ne întoarcem acolo; din linkul din email, mergem pe Home
  const { from } = useLocalSearchParams<{ from?: string }>();
  const fromSettings = from === 'settings';
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const hasLength = password.length >= 8;
  const hasDigit = /\d/.test(password);
  const valid = hasLength && hasDigit;

  const save = async () => {
    if (!valid || busy) return;
    setError(null);
    setBusy(true);
    try {
      await updatePassword(password);
      if (fromSettings) router.back();
      else router.replace('/home');
    } catch (e) {
      console.warn('[auth] Parolă nouă:', e);
      setError(authErrorMessage(e));
      setBusy(false);
    }
  };

  // Link expirat sau folosit deja
  if (linkError && !session) {
    return (
      <OnboardingScreen
        back={false}
        jp="あいことば"
        kicker={t('reset.kicker')}
        title={t('reset.brokenTitle')}
        helper={t(`reset.linkError.${linkError}`)}
        primary={{
          label: t('reset.requestNew'),
          onPress: () => {
            clearLinkError();
            router.replace('/forgot-password');
          },
        }}
      />
    );
  }

  // Așteptăm sesiunea din link (durează o clipă)
  if (!session) {
    return (
      <OnboardingScreen
        back={false}
        jp="あいことば"
        kicker={t('reset.kicker')}
        title={t('reset.checkingTitle')}
        helper={t('reset.checkingHelper')}
        primary={{ label: t('reset.wait'), onPress: () => {}, disabled: true }}>
        <ActivityIndicator color={c.ink} />
      </OnboardingScreen>
    );
  }

  return (
    <OnboardingScreen
      back={fromSettings}
      jp="あいことば"
      kicker={t('reset.kicker')}
      title={t('reset.title')}
      helper={t('reset.helper', { email: session.user.email })}
      primary={{ label: t('reset.save'), onPress: save, disabled: !valid, loading: busy }}>
      <TextField
        label={t('reset.label')}
        value={password}
        onChangeText={setPassword}
        secureToggle
        autoFocus
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="new-password"
        textContentType="newPassword"
        passwordRules="minlength: 8; required: digit;"
        returnKeyType="done"
        onSubmitEditing={save}
      />

      <View className="mt-6 gap-2">
        <ChecklistItem label={t('common.rule8')} done={hasLength} />
        <ChecklistItem label={t('common.ruleDigit')} done={hasDigit} />
      </View>

      <FormError message={error} className="mt-4" />
    </OnboardingScreen>
  );
}
