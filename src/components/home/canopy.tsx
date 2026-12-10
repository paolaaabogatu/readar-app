import Svg, { Path } from 'react-native-svg';

import { useThemeColors } from '@/theme/colors';

// Forma de washi din Figma („Canopy (washi, decorative)”), 309 × 239
const PATH =
  'M32.26 54.6C62.26 2.6 142.26-9.4 206.26 6.6 274.26 22.6 314.26 72.6 308.26 134.6 302.26 198.6 240.26 236.6 160.26 238.6 80.26 240.6 14.26 206.6 2.26 150.6-5.74 112.6 8.26 86.6 32.26 54.6Z';

/** Petecul de hârtie washi din spatele copertei zilei (decorativ). */
export function Canopy({ width = 309 }: { width?: number }) {
  const c = useThemeColors();
  return (
    <Svg
      width={width}
      height={(width * 239) / 309}
      viewBox="-1 -1 311 241"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants">
      <Path d={PATH} fill={c.paperRaised} stroke={c.line} strokeWidth={1} />
    </Svg>
  );
}
