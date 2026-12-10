import { router } from 'expo-router';
import { useRef, useState, type ComponentRef } from 'react';
import { TextInput, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { signInMethods } from '@/components/auth/sign-in-methods';
import { ChoiceList, OnboardingScreen } from '@/components/onboarding';
import { FormError, TextField } from '@/components/ui';
import { useAuth } from '@/context/auth-context';
import type { SignInMethod } from '@/context/onboarding-context';
import { authErrorMessage } from '@/utils/auth-errors';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Auth / Intră (Figma v8 / 07): „Bine ai revenit!”, pentru cine are deja cont.
 * Aceleași metode ca la înregistrare (v8 / 03 Cum intri): email, Apple, Google.
 * După login, Expo Router mută singur utilizatorul pe Home (rutele protejate din _layout).
 */
export function WelcomeBackPage() {
  const { t } = useTranslation();
  const { signInWithEmail, signInWithGoogle } = useAuth();
  const [method, setMethod] = useState<SignInMethod>('email');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const passwordRef = useRef<ComponentRef<typeof TextInput>>(null);

  const emailValid = EMAIL.test(email.trim()) && password.length > 0;

  const signIn = async () => {
    if (busy) return;
    setError(null);

    if (method === 'apple') return setError(t('methods.appleSoon'));
    if (method === 'email' && !emailValid) return;

    setBusy(true);
    try {
      if (method === 'email') {
        await signInWithEmail(email, password);
      } else {
        const signedIn = await signInWithGoogle();
        if (!signedIn) setBusy(false); // a închis fereastra Google
      }
    } catch (e) {
      console.warn(`[auth] Intrare cu ${method}:`, e);
      setError(authErrorMessage(e));
      setBusy(false);
    }
  };

  return (
    <OnboardingScreen
      jp="おかえり"
      kicker={t('welcomeBack.kicker')}
      title={t('welcomeBack.title')}
      helper={t('welcomeBack.helper')}
      primary={{
        label: t('welcomeBack.signIn'),
        onPress: signIn,
        disabled: method === 'email' && !emailValid,
        loading: busy,
      }}
      secondary={
        method === 'email'
          ? { label: t('welcomeBack.forgot'), onPress: () => router.push('/forgot-password') }
          : undefined
      }>
      <ChoiceList
        options={signInMethods('existing', t)}
        value={method}
        onChange={(id) => {
          setError(null);
          setMethod(id);
        }}
      />

      {/* Câmpurile apar doar pentru email */}
      {method === 'email' && (
        <View className="mt-8">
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
            autoComplete="current-password"
            textContentType="password"
            returnKeyType="go"
            onSubmitEditing={signIn}
            className="mt-4"
          />
        </View>
      )}

      <FormError message={error} className="mt-4" />
    </OnboardingScreen>
  );
}
