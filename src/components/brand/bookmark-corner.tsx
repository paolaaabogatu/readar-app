import Svg, { Path } from 'react-native-svg';

import { useThemeColors } from '@/theme/colors';

type Props = {
  size?: number;
};

/** Colțul de pagină îndoit, ca un semn de carte: momiji în față, hârtie în spate. */
export function BookmarkCorner({ size = 40 }: Props) {
  const c = useThemeColors();
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants">
      <Path d="M0 0H40V40Z" fill={c.paperRaised} />
      <Path d="M0 0L40 40H0Z" fill={c.momiji} />
    </Svg>
  );
}
