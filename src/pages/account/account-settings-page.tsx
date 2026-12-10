import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { Avatar, PageScreen, SettingsGroup, SettingsRow } from '@/components/account';
import { FormError } from '@/components/ui';
import { useAuth } from '@/context/auth-context';
import { useThemeColors } from '@/theme/colors';
import { authErrorMessage } from '@/utils/auth-errors';
import { displayName } from '@/utils/profile';

/** Cont 02 — Setări cont (din profil, Figma): fotografia, numele, emailul, parola și ștergerea contului. */
export function AccountSettingsPage() {
  const { t } = useTranslation();
  const { user, deleteAccount } = useAuth();
  const c = useThemeColors();
  const [error, setError] = useState<string | null>(null);
  const name = displayName(user);
  // Conturile făcute doar cu Google n-au parolă de schimbat
  const hasPassword = user?.app_metadata?.providers?.includes('email') ?? user?.app_metadata?.provider === 'email';

  const confirmDelete = () =>
    Alert.alert(t('accountSettings.deleteTitle'), t('accountSettings.deleteMessage'), [
      { text: t('accountSettings.cancel'), style: 'cancel' },
      {
        text: t('accountSettings.deleteConfirm'),
        style: 'destructive',
        onPress: async () => {
          setError(null);
          try {
            await deleteAccount();
          } catch (e) {
            console.warn('[auth] Ștergere cont:', e);
            setError(authErrorMessage(e));
          }
        },
      },
    ]);

  return (
    <PageScreen
      back
      jp="わたし"
      kicker={t('accountSettings.kicker')}
      title={t('accountSettings.title')}
      helper={t('accountSettings.helper')}>
      {/* Fotografia (deocamdată inițiala) */}
      <View className="flex-row items-center">
        <Avatar name={name} size={64} />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('accountSettings.changePhotoSoon')}
          disabled
          className="ml-4 h-10 flex-row items-center gap-1.5 opacity-60">
          <Ionicons name="camera-outline" size={16} color={c.fold} />
          <Text className="font-sans-medium text-[13px] text-fold">{t('accountSettings.changePhoto')}</Text>
        </Pressable>
      </View>

      <SettingsGroup label={t('accountSettings.data')} className="mt-7">
        <SettingsRow
          icon="person-outline"
          label={t('accountSettings.name')}
          value={name}
          divider
          onPress={() => router.push('/account-name')}
        />
        <SettingsRow
          icon="mail-outline"
          label={t('accountSettings.email')}
          value={user?.email}
          chevron={false}
          divider={hasPassword}
        />
        {hasPassword && (
          <SettingsRow
            icon="lock-closed-outline"
            label={t('accountSettings.password')}
            value="••••••••"
            onPress={() => router.push({ pathname: '/reset-password', params: { from: 'settings' } })}
          />
        )}
      </SettingsGroup>

      <SettingsGroup label={t('accountSettings.danger')} className="mt-6">
        <SettingsRow
          icon="trash-outline"
          label={t('accountSettings.delete')}
          detail={t('accountSettings.deleteDetail')}
          destructive
          onPress={confirmDelete}
        />
      </SettingsGroup>

      <FormError message={error} className="mt-4" />
    </PageScreen>
  );
}
