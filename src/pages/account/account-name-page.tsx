import { router } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { OnboardingScreen } from '@/components/onboarding';
import { FormError, TextField } from '@/components/ui';
import { useAuth } from '@/context/auth-context';
import { authErrorMessage } from '@/utils/auth-errors';
import { displayName } from '@/utils/profile';

/** Setări cont → Nume: același ecran ca „Cum te cheamă?” din onboarding, pentru schimbarea numelui. */
export function AccountNamePage() {
  const { t } = useTranslation();
  const { user, updateProfile } = useAuth();
  const [name, setName] = useState(displayName(user));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const save = async () => {
    if (!name.trim() || busy) return;
    setError(null);
    setBusy(true);
    try {
      await updateProfile({ name: name.trim() });
      router.back();
    } catch (e) {
      setError(authErrorMessage(e));
      setBusy(false);
    }
  };

  return (
    <OnboardingScreen
      jp="なまえ"
      kicker={t('onboarding.name.kicker')}
      title={t('onboarding.name.title')}
      helper={t('accountName.helper')}
      primary={{ label: t('common.save'), onPress: save, disabled: !name.trim(), loading: busy }}>
      <TextField
        label={t('common.firstNameLabel')}
        value={name}
        onChangeText={setName}
        autoFocus
        autoCapitalize="words"
        autoComplete="given-name"
        textContentType="givenName"
        returnKeyType="done"
        onSubmitEditing={save}
      />
      <FormError message={error} className="mt-4" />
    </OnboardingScreen>
  );
}
