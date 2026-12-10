import { Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useTranslation } from 'react-i18next';

import { palette } from '@/theme/colors';

type Props = {
  title: string;
  author: string;
  /** Culoarea copertei. */
  color: string;
  /** Lățimea; înălțimea urmează proporția din Figma (160 × 236). */
  width?: number;
  /** Colțul momiji, ca un semn de carte (pe coperta mare). */
  bookmark?: boolean;
};

/**
 * Coperta desenată (Figma → „Cover / …”): plan colorat, o linie fină, titlul în Garamond și autorul cu majuscule.
 * Culorile copertei rămân aceleași și noaptea (sunt „obiecte”, nu interfață).
 */
export function BookCover({ title, author, color, width = 160, bookmark = false }: Props) {
  const { t } = useTranslation();
  const k = width / 160;
  const paper = palette.light.paper;

  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={t('home.cover', { title, author })}
      style={{
        width,
        height: 236 * k,
        backgroundColor: color,
        borderRadius: 6 * k,
        overflow: 'hidden',
        padding: 13 * k,
      }}>
      <View style={{ height: 1, backgroundColor: paper, opacity: 0.9 }} />
      <Text
        style={{
          marginTop: 13 * k,
          fontFamily: 'EBGaramond_400Regular',
          fontSize: 20 * k,
          lineHeight: 22 * k,
          color: paper,
        }}
        numberOfLines={3}>
        {title}
      </Text>
      <Text
        style={{
          position: 'absolute',
          left: 13 * k,
          bottom: 17 * k,
          fontFamily: 'Inter_500Medium',
          fontSize: 8.6 * k,
          letterSpacing: 1.6 * k,
          textTransform: 'uppercase',
          color: paper,
        }}>
        {author}
      </Text>
      {bookmark && (
        <Svg width={26 * k} height={26 * k} viewBox="0 0 26 26" style={{ position: 'absolute', top: 0, right: 0 }}>
          <Path d="M0 0H26V26Z" fill={palette.light.momiji} />
        </Svg>
      )}
    </View>
  );
}
