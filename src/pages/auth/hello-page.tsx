import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { HeroSplit } from '@/components/brand';
import { DevLink } from '@/components/dev';
import { OnboardingScreen } from '@/components/onboarding';
import { Label } from '@/components/ui';

/**
 * Auth / Welcome, după Figma „Onboarding v8 — half-half mark, brand-safe” → „v8 / 01 Salut”.
 */
export function HelloPage() {
  const { t } = useTranslation();
  return (
    <OnboardingScreen
      back={false}
      jp="ようこそ"
      kicker={t('hello.kicker')}
      title={t('hello.title')}
      helper={t('hello.helper')}
      bleed
      primary={{ label: t('hello.start'), onPress: () => router.push('/onboarding/whats-your-name') }}
      secondary={{ label: t('hello.haveAccount'), onPress: () => router.push('/welcome-back') }}
      footer={
        <>
          <Label size="xs" className="text-center">
            readar.app
          </Label>
          <DevLink label={t('hello.dev')} href="/components" className="mt-2" />
        </>
      }>
      <HeroSplit photo={require('@/assets/images/auth-welcome.jpg')} />
    </OnboardingScreen>
  );
}
