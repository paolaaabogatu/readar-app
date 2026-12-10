import { Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useTranslation } from 'react-i18next';

import { useThemeColors } from '@/theme/colors';

type Props = {
  label: string;
  /** Regula e îndeplinită (bifă indigo) sau nu încă (gri). */
  done?: boolean;
};

/** Rând cu bifă, de exemplu regulile de parolă („Cel puțin 8 litere”). */
export function ChecklistItem({ label, done = false }: Props) {
  const c = useThemeColors();
  const { t } = useTranslation();
  return (
    <View
      accessible
      accessibilityRole="text"
      accessibilityLabel={`${label}, ${done ? t('common.done') : t('common.notDone')}`}
      className="flex-row items-center gap-2.5">
      <Svg width={14} height={14} viewBox="0 0 14 14" fill="none">
        <Path
          d="M2.5 7.5l3 3 6-7"
          stroke={done ? c.ink : c.inkMuted}
          strokeWidth={1.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </Svg>
      <Text className={`font-sans text-[13px] leading-[19.5px] ${done ? 'text-ink' : 'text-ink-muted'}`}>{label}</Text>
    </View>
  );
}
