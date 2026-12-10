import { Ionicons } from '@expo/vector-icons';
import Constants from 'expo-constants';
import { router } from 'expo-router';
import { Alert, Pressable, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { Avatar, PageScreen, SettingsGroup, SettingsRow } from '@/components/account';
import { Jp } from '@/components/ui';
import { useAuth } from '@/context/auth-context';
import { useLanguage } from '@/i18n';
import { useThemeColors } from '@/theme/colors';
import { displayName } from '@/utils/profile';

/** Cont 01 — Setări (tabul Cont, Figma): profilul, abonamentul, aplicația, ajutorul și deconectarea. */
export function AccountPage() {
  const { t } = useTranslation();
  const { name: languageName } = useLanguage();
  const { user, signOut } = useAuth();
  const c = useThemeColors();
  const name = displayName(user);

  const confirmSignOut = () =>
    Alert.alert(t('account.signOutTitle'), t('account.signOutMessage'), [
      { text: t('account.stay'), style: 'cancel' },
      { text: t('account.signOutConfirm'), style: 'destructive', onPress: () => signOut() },
    ]);

  return (
    <PageScreen
      withTabBar
      jp="わたし"
      kicker={t('account.kicker')}
      title={t('account.title')}
      helper={t('account.helper')}>
      {/* Profil → Setări cont */}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${name}, ${user?.email ?? ''}. ${t('account.settingsLink')}`}
        onPress={() => router.push('/account-settings')}>
        {({ pressed }) => (
          <View
            className={`h-[88px] flex-row items-center rounded-[14px] px-4 ${pressed ? 'bg-paper' : 'bg-paper-raised'}`}>
            <Avatar name={name} />
            <View className="ml-3.5 flex-1">
              <Text numberOfLines={1} className="font-display text-[22px] leading-[27px] text-ink">
                {name}
              </Text>
              <Text numberOfLines={1} className="mt-0.5 font-sans text-[12px] text-ink-muted">
                {user?.email}
              </Text>
            </View>
            <Text className="ml-2 font-sans-medium text-[12px] text-fold">{t('account.settingsLink')}</Text>
            <View className="ml-2">
              <Ionicons name="chevron-forward" size={16} color={c.inkMuted} />
            </View>
          </View>
        )}
      </Pressable>

      <SettingsGroup label={t('account.sections.subscription')} className="mt-7">
        <SettingsRow icon="card-outline" label={t('account.subscription')} value={t('account.free')} />
      </SettingsGroup>

      <SettingsGroup label={t('account.sections.app')} className="mt-6">
        <SettingsRow
          icon="globe-outline"
          label={t('account.language')}
          value={languageName}
          divider
          onPress={() => router.push('/account-language')}
        />
        <SettingsRow icon="notifications-outline" label={t('account.notifications')} value={t('account.on')} />
      </SettingsGroup>

      <SettingsGroup label={t('account.sections.help')} className="mt-6">
        <SettingsRow icon="mail-outline" label={t('account.contact')} divider />
        <SettingsRow icon="help-circle-outline" label={t('account.faq')} divider />
        <SettingsRow icon="document-text-outline" label={t('account.terms')} divider />
        <SettingsRow icon="shield-outline" label={t('account.privacy')} />
      </SettingsGroup>

      <SettingsGroup className="mt-8">
        <SettingsRow
          icon="log-out-outline"
          label={t('account.signOut')}
          chevron={false}
          destructive
          onPress={confirmSignOut}
        />
      </SettingsGroup>

      <View className="mt-6 flex-row items-center justify-center gap-2">
        <Text className="font-sans text-[11px] text-ink-muted">Readar {Constants.expoConfig?.version ?? '1.0'}</Text>
        <Text className="font-sans text-[11px] text-ink-muted">·</Text>
        <Jp tone="muted" className="tracking-normal">
          ほんをよむ
        </Jp>
      </View>
    </PageScreen>
  );
}
