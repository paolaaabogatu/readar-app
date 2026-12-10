import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { OnboardingScreen } from '@/components/onboarding';
import { ChipGroup } from '@/components/ui';
import { useAuth } from '@/context/auth-context';
import { useOnboarding } from '@/context/onboarding-context';

// Genurile se salvează ca id-uri (la fel în orice limbă); textul vine din traduceri
const GENRES = [
  'adventure',
  'fairyTales',
  'animals',
  'space',
  'mystery',
  'comics',
  'friendship',
  'nature',
  'history',
] as const;

/** Onboarding / 05 Ce-ți place (Figma v8): pasul 4 din 4. */
export function WhatYouLikePage() {
  const { t } = useTranslation();
  const { genres, update } = useOnboarding();
  const { session, updateProfile } = useAuth();

  const next = () => {
    // Genurile se salvează pe cont (dacă e deja logat); nu blocăm ecranul pentru asta
    if (session && genres.length > 0) updateProfile({ genres }).catch(() => {});
    router.push('/onboarding/well-done');
  };

  return (
    <OnboardingScreen
      step={4}
      total={4}
      jp="すき"
      kicker={t('onboarding.genres.kicker')}
      title={t('onboarding.genres.title')}
      helper={t('onboarding.genres.helper')}
      primary={{ label: t('common.continue'), onPress: next, disabled: genres.length === 0 }}
      secondary={{ label: t('onboarding.genres.skip'), onPress: next }}>
      <ChipGroup
        options={[...GENRES]}
        getLabel={(id) => t(`onboarding.genres.list.${id as (typeof GENRES)[number]}`)}
        value={genres}
        onChange={(value) => update({ genres: value })}
      />
    </OnboardingScreen>
  );
}
