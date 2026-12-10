import { router } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { signInMethods } from '@/components/auth/sign-in-methods';
import { ChoiceList, OnboardingScreen } from '@/components/onboarding';
import { FormError } from '@/components/ui';
import { useAuth } from '@/context/auth-context';
import { useOnboarding } from '@/context/onboarding-context';
import { authErrorMessage } from '@/utils/auth-errors';

/** Onboarding / 03 Cum intri (Figma v8): pasul 2 din 4. */
export function HowToSignInPage() {
  const { t } = useTranslation();
  const { name, method, update } = useOnboarding();
  const { signInWithGoogle, updateProfile } = useAuth();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const next = async () => {
    setError(null);

    // Cu emailul, contul se face la pasul următor (parola)
    if (method === 'email') return router.push('/onboarding/secret-password');

    // Apple cere cont de Apple Developer plătit; îl activăm mai târziu
    if (method === 'apple') return setError(t('methods.appleSoon'));

    setBusy(true);
    try {
      const signedIn = await signInWithGoogle();
      if (!signedIn) {
        console.log('[auth] Google: fereastra a fost închisă fără login');
        setError(t('onboarding.method.googleCancelled'));
        return;
      }
      if (name.trim()) await updateProfile({ name: name.trim() });
      router.push('/onboarding/what-you-like');
    } catch (e) {
      console.warn('[auth] Google:', e);
      setError(authErrorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <OnboardingScreen
      step={2}
      total={4}
      jp="いりぐち"
      kicker={t('onboarding.method.kicker')}
      title={t('onboarding.method.title')}
      helper={t('onboarding.method.helper')}
      primary={{ label: t('common.continue'), onPress: next, loading: busy }}>
      <ChoiceList
        options={signInMethods('new', t)}
        value={method}
        onChange={(id) => {
          setError(null);
          update({ method: id });
        }}
      />
      <FormError message={error} className="mt-4" />
    </OnboardingScreen>
  );
}
