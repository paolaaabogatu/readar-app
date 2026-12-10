import { Image, type ImageSourcePropType, Text, View, useWindowDimensions } from 'react-native';

import { ReadarMark } from '@/components/readar/readar-mark';
import { palette, useIsDark, useThemeColors } from '@/theme/colors';

type Props = {
  /** Fotografia din dreapta (ziua). */
  photo: ImageSourcePropType;
  /** Fotografia stă în dreapta (implicit) sau în stânga. */
  side?: 'right' | 'left';
};

// Proporțiile din Figma (ecran de 390 px): poză 240 × 318, simbol 196, simbolul la 58 px de sus
const BASE = 390;

/**
 * Simbolul Readar „jumătate-jumătate” (Onboarding v8).
 * Ziua (Washi): jumătatea de pe hârtie e indigo, cea de pe fotografie e crem.
 * Noaptea (Yoru, v8 / 01 Salut — Yoru): în locul fotografiei e un panou de washi luminat (shoji),
 * jumătatea de pe hârtia întunecată e crem, cea de pe panou e indigo, cu eticheta „あかり — LUMINĂ DE SEARĂ”.
 */
export function HeroSplit({ photo, side = 'right' }: Props) {
  const { width } = useWindowDimensions();
  const c = useThemeColors();
  const dark = useIsDark();
  const day = palette.light; // panoul de washi rămâne luminos și noaptea
  const k = width / BASE;

  const photoW = 240 * k;
  const photoH = 318 * k;
  const markSize = 196 * k;
  const markTop = 58 * k;
  const edge = side === 'right' ? width - photoW : photoW; // marginea pozei
  const markLeft = edge - markSize / 2;

  return (
    <View style={{ height: photoH }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {/* Simbolul pe hârtie: cerneala temei (indigo ziua, crem noaptea) */}
      <View style={{ position: 'absolute', top: markTop, left: markLeft }}>
        <ReadarMark size={markSize} />
      </View>

      {/* Fotografia (ziua) sau panoul de washi (noaptea), cu jumătatea de simbol care cade pe ea */}
      <View
        style={{
          position: 'absolute',
          top: 0,
          width: photoW,
          height: photoH,
          overflow: 'hidden',
          backgroundColor: dark ? day.paper : undefined,
          [side]: 0,
        }}>
        {!dark && <Image source={photo} style={{ width: photoW, height: photoH }} resizeMode="cover" />}
        <View style={{ position: 'absolute', top: markTop, left: markLeft - (side === 'right' ? edge : 0) }}>
          {dark ? (
            <ReadarMark size={markSize} color={day.indigo} foldColor={day.fold} />
          ) : (
            <ReadarMark size={markSize} color={c.paper} />
          )}
        </View>

        {dark && (
          <View
            style={{ position: 'absolute', left: 24 * k, bottom: 22 * k }}
            className="flex-row items-center gap-2.5">
            <Text lang="ja" className="font-jp text-[11px]" style={{ color: day.kinakoInk }}>
              あかり
            </Text>
            <View style={{ width: 18 * k, height: 1, backgroundColor: day.inkMuted }} />
            <Text className="font-sans-medium text-[9px] uppercase tracking-[2.2px]" style={{ color: day.inkMuted }}>
              Lumină de seară
            </Text>
          </View>
        )}
      </View>
    </View>
  );
}
