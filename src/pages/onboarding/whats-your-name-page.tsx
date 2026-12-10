import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { OnboardingScreen } from '@/components/onboarding';
import { TextField } from '@/components/ui';
import { useOnboarding } from '@/context/onboarding-context';

export function WhatsYourNamePage() {
  const { t } = useTranslation();
  const { name, update } = useOnboarding();
  const valid = name.trim().length > 0;

  const next = () => router.push('/onboarding/how-to-sign-in');

  return (
    <OnboardingScreen
      step={1}
      total={4}
      jp="なまえ"
      kicker={t('onboarding.name.kicker')}
      title={t('onboarding.name.title')}
      helper={t('onboarding.name.helper')}
      primary={{ label: t('common.continue'), onPress: next, disabled: !valid }}>
      <TextField
        label={t('common.firstNameLabel')}
        value={name}
        onChangeText={(text) => update({ name: text })}
        placeholder={t('common.firstNamePlaceholder')}
        autoFocus
        autoCapitalize="words"
        autoComplete="given-name"
        textContentType="givenName"
        returnKeyType="next"
        onSubmitEditing={() => valid && next()}
      />
    </OnboardingScreen>
  );
}
