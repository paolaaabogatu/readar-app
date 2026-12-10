import { useTranslation } from 'react-i18next';

import { PageScreen } from '@/components/account';

/** Scanează, când build-ul instalat nu are încă camera (Expo Go sau un build vechi). */
export function ScanUnavailable() {
  const { t } = useTranslation();
  return (
    <PageScreen
      back
      jp="ほんをさがす"
      kicker={t('scan.kicker')}
      title={t('scan.title')}
      helper={t('scan.unavailable')}
    />
  );
}
