import { useEffect } from 'react';
import { Pressable, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';

import { ReadarMark } from '@/components/readar/readar-mark';
import { useIsDark, useThemeColors } from '@/theme/colors';

type Props = {
  onPress: () => void;
  accessibilityLabel: string;
};

const SIZE = 160;

/**
 * Butonul de scanare (Figma → „Scan button”, Large / Idle): floarea Readar într-un disc,
 * cu două cercuri fine în jur și o petală sakura care plutește încet lângă el.
 */
export function ScanButton({ onPress, accessibilityLabel }: Props) {
  const c = useThemeColors();
  const dark = useIsDark();

  // Petala: urcă și coboară puțin și se rotește lent (Figma K5 — „mișcare lentă”)
  const drift = useSharedValue(0);
  useEffect(() => {
    drift.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 3200, easing: Easing.inOut(Easing.sin) }),
        withTiming(0, { duration: 3200, easing: Easing.inOut(Easing.sin) }),
      ),
      -1,
    );
  }, [drift]);
  const petalStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: -6 * drift.value },
      { translateX: 3 * drift.value },
      { rotate: `${24 + 14 * drift.value}deg` },
    ],
  }));

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      style={{ width: SIZE, height: SIZE }}>
      {({ pressed }) => (
        <>
          {/* Cercurile fine din jurul discului */}
          <View
            pointerEvents="none"
            style={{
              position: 'absolute',
              inset: 0,
              borderRadius: SIZE / 2,
              borderWidth: 0.8,
              borderColor: c.inkWhisper,
              opacity: dark ? 0.6 : 0.5,
            }}
          />
          <View
            pointerEvents="none"
            style={{
              position: 'absolute',
              top: 16,
              left: 16,
              right: 16,
              bottom: 16,
              borderRadius: 64,
              borderWidth: 0.8,
              borderColor: c.inkWhisper,
              opacity: dark ? 0.9 : 0.8,
            }}
          />

          <View
            pointerEvents="none"
            style={{
              position: 'absolute',
              top: 32,
              left: 32,
              width: 96,
              height: 96,
              borderRadius: 48,
              backgroundColor: c.indigo,
              alignItems: 'center',
              justifyContent: 'center',
              transform: [{ scale: pressed ? 0.96 : 1 }],
            }}>
            {/* Floarea: hârtie pe disc (crem ziua, închisă noaptea), colțul momiji / sakura */}
            <ReadarMark size={70} color={c.paper} foldColor={dark ? c.sakura : c.momiji} />
          </View>

          {/* Petala care plutește (decorativă) */}
          <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: 148, top: 16 }, petalStyle]}>
            <Svg width={8} height={16} viewBox="0 0 8 16">
              <Path d="M4 0C7 4 8.5 9 4 16 -0.5 9 1 4 4 0Z" fill={c.sakura} />
            </Svg>
          </Animated.View>
        </>
      )}
    </Pressable>
  );
}
