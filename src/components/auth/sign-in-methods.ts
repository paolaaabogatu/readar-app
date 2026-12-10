import type { TFunction } from 'i18next';

import type { ChoiceOption } from '@/components/onboarding';
import type { SignInMethod } from '@/context/onboarding-context';

/**
 * Metodele de intrare, aceleași la înregistrare („Cum vrei să intri?”) și la cont existent („Bine ai revenit!”).
 * Diferă doar textul de sub email: la cont nou îți alegi o parolă, la cont existent o scrii.
 */
export function signInMethods(mode: 'new' | 'existing', t: TFunction): ChoiceOption<SignInMethod>[] {
  return [
    {
      id: 'email',
      title: t('methods.email'),
      subtitle: mode === 'new' ? t('methods.emailNew') : t('methods.emailExisting'),
      icon: 'mail-outline',
    },
    { id: 'apple', title: t('methods.apple'), subtitle: t('common.soon'), icon: 'logo-apple' },
    { id: 'google', title: t('methods.google'), icon: 'logo-google' },
  ];
}
