import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, Pressable, Text, View, type PressableProps } from 'react-native';
import { useTranslation } from 'react-i18next';

import { useThemeColors } from '@/theme/colors';

export type SocialProvider = 'apple' | 'google' | 'facebook';

const PROVIDERS: Record<SocialProvider, { icon: keyof typeof Ionicons.glyphMap; name: string }> = {
  apple: { icon: 'logo-apple', name: 'Apple' },
  google: { icon: 'logo-google', name: 'Google' },
  facebook: { icon: 'logo-facebook', name: 'Facebook' },
};

type Props = Omit<PressableProps, 'children'> & {
  provider: SocialProvider;
  /** Pastilă pe toată lățimea, cu iconul și textul („Continuă cu Google”), ca butonul secondary din v8. */
  withLabel?: boolean;
  /** Arată un indicator de încărcare și blochează apăsarea. */
  loading?: boolean;
  className?: string;
};

/** Butonul de conectare cu Apple, Google sau Facebook (doar iconul, cu etichetă pentru accesibilitate). */
export function SocialButton({ provider, withLabel = false, loading = false, disabled, className, ...rest }: Props) {
  const { t } = useTranslation();
  const c = useThemeColors();
  const p = PROVIDERS[provider];
  const label = t('methods.continueWith', { provider: p.name });
  const blocked = !!disabled || loading;

  if (withLabel) {
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityState={{ disabled: blocked, busy: loading }}
        disabled={blocked}
        {...rest}>
        {({ pressed }) => (
          <View
            className={`h-14 w-full flex-row items-center justify-center gap-2.5 rounded-full border border-ink ${pressed ? 'bg-paper-raised' : 'bg-transparent'} ${blocked ? 'opacity-40' : ''} ${className ?? ''}`}>
            {loading ? (
              <ActivityIndicator size="small" color={c.ink} />
            ) : (
              <Ionicons name={p.icon} size={18} color={c.ink} />
            )}
            <Text className="font-sans-medium text-[15px] tracking-[0.3px] text-ink">{label}</Text>
          </View>
        )}
      </Pressable>
    );
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={blocked}
      className={`h-[52px] flex-1 items-center justify-center rounded-2xl border border-line bg-paper-raised active:opacity-70 ${className ?? ''}`}
      {...rest}>
      <Ionicons name={p.icon} size={20} color={c.ink} />
    </Pressable>
  );
}
