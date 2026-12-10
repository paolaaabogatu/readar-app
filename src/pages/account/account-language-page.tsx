import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { PageScreen, SettingsGroup, SettingsRow } from '@/components/account';
import { LANGUAGES, useLanguage } from '@/i18n';

/** Cont → Limbă: alegerea limbii aplicației. Se aplică imediat și se ține minte pe telefon. */
export function AccountLanguagePage() {
  const { t } = useTranslation();
  const { language, setLanguage } = useLanguage();

  return (
    <PageScreen
      back
      jp="ことば"
      kicker={t('language.kicker')}
      title={t('language.title')}
      helper={t('language.helper')}>
      <SettingsGroup>
        {LANGUAGES.map((l, i) => {
          const selected = l.code === language;
          return (
            <SettingsRow
              key={l.code}
              icon={selected ? 'checkmark' : 'globe-outline'}
              label={l.name}
              value={selected ? t('language.current') : undefined}
              chevron={false}
              divider={i < LANGUAGES.length - 1}
              onPress={async () => {
                if (!selected) await setLanguage(l.code);
                router.back();
              }}
            />
          );
        })}
      </SettingsGroup>
    </PageScreen>
  );
}
