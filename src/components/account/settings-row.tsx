import { Ionicons } from '@expo/vector-icons';
import { Pressable, Text, View } from 'react-native';

import { useThemeColors } from '@/theme/colors';

type Props = {
  /** Iconul din cerc (Ionicons), de exemplu 'globe-outline'. */
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  /** Text mic sub etichetă (de exemplu avertismentul de la „Șterge contul”). */
  detail?: string;
  /** Valoarea din dreapta („Gratuit”, „Română”, emailul). */
  value?: string;
  /** Săgeata din dreapta (implicit da). */
  chevron?: boolean;
  /** Linia de sub rând, când mai urmează unul în același grup. */
  divider?: boolean;
  /** Acțiune periculoasă (deconectare, ștergere): cerc sakura, text momiji. */
  destructive?: boolean;
  onPress?: () => void;
};

/**
 * Rândul din setări (Figma → „Settings row”, tipurile Navigare și Destructiv):
 * cerc cu icon, etichetă, detaliu opțional, valoare și săgeată.
 */
export function SettingsRow({
  icon,
  label,
  detail,
  value,
  chevron = true,
  divider = false,
  destructive = false,
  onPress,
}: Props) {
  const c = useThemeColors();
  const tint = destructive ? c.momijiInk : c.ink;

  return (
    <Pressable
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityLabel={[label, value, detail].filter(Boolean).join(', ')}
      disabled={!onPress}
      onPress={onPress}>
      {({ pressed }) => (
        <View
          className={`flex-row items-center px-3 ${detail ? 'min-h-[76px] py-3' : 'h-[60px]'} ${pressed ? 'bg-paper' : ''}`}>
          <View className={`h-9 w-9 items-center justify-center rounded-full ${destructive ? 'bg-sakura' : 'bg-mist'}`}>
            <Ionicons name={icon} size={18} color={tint} />
          </View>

          <View className="ml-3 flex-1">
            <Text
              className={`font-sans-medium text-[15px] leading-[18px] ${destructive ? 'text-momiji-ink' : 'text-ink'}`}>
              {label}
            </Text>
            {detail && <Text className="mt-0.5 font-sans text-[12px] leading-[15px] text-ink-muted">{detail}</Text>}
          </View>

          {value && (
            <Text numberOfLines={1} className="ml-3 max-w-[150px] font-sans text-[13px] text-ink-muted">
              {value}
            </Text>
          )}
          {chevron && (
            <View className="ml-3">
              <Ionicons name="chevron-forward" size={16} color={c.inkMuted} />
            </View>
          )}

          {divider && <View className="absolute bottom-0 left-[60px] right-0 h-px bg-line" />}
        </View>
      )}
    </Pressable>
  );
}
