import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { HeroSplit } from '@/components/brand';
import { OnboardingScreen } from '@/components/onboarding';
import { useAuth } from '@/context/auth-context';
import { useOnboarding } from '@/context/onboarding-context';

/** Onboarding / 06 Gata (Figma v8): finalul, cu numele ales la pasul 1. */
export function WellDonePage() {
  const { t } = useTranslation();
  const { name, email } = useOnboarding();
  const { session } = useAuth();
  const firstName = name.trim();

  // Fără sesiune înseamnă că Supabase așteaptă confirmarea emailului
  const waitingForEmail = !session;

  return (
    <OnboardingScreen
      back={false}
      step={4}
      total={4}
      jp="はじまり"
      kicker={t('onboarding.done.kicker')}
      title={firstName ? t('onboarding.done.title', { name: firstName }) : t('onboarding.done.titleNoName')}
      helper={
        waitingForEmail
          ? email
            ? t('onboarding.done.helperEmail', { email: email.trim() })
            : t('onboarding.done.helperEmailNoAddress')
          : t('onboarding.done.helper')
      }
      bleed
      // replace: după onboarding nu se mai poate reveni cu „înapoi”
      primary={
        waitingForEmail
          ? { label: t('onboarding.done.signIn'), onPress: () => router.replace('/welcome-back') }
          : { label: t('onboarding.done.read'), onPress: () => router.replace('/home') }
      }>
      <HeroSplit photo={require('@/assets/images/onboarding-done.jpg')} side="left" />
    </OnboardingScreen>
  );
}
