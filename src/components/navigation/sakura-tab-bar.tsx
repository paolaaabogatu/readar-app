import { Ionicons } from '@expo/vector-icons';
import type { BottomTabBarProps } from 'expo-router/tabs';
import { useEffect } from 'react';
import { Pressable, View, useWindowDimensions } from 'react-native';
import Animated, {
  interpolate,
  useAnimatedProps,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  type SharedValue,
} from 'react-native-reanimated';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import { useIsDark, useThemeColors } from '@/theme/colors';

type TabMeta = {
  labelKey: 'tabs.home' | 'tabs.scan' | 'tabs.favorites' | 'tabs.account';
  icon: keyof typeof Ionicons.glyphMap;
  iconActive: keyof typeof Ionicons.glyphMap;
};

// Taburile din Figma (Navbar / Sakura 3): Acasă, Favorite, Cont
const TABS: Record<string, TabMeta> = {
  home: { labelKey: 'tabs.home', icon: 'home-outline', iconActive: 'home-outline' },
  favorites: { labelKey: 'tabs.favorites', icon: 'heart-outline', iconActive: 'heart' },
  account: { labelKey: 'tabs.account', icon: 'person-outline', iconActive: 'person-outline' },
};

// Măsurile din Figma, pentru o bară de 342 × 86 (bara propriu-zisă: 62 px înălțime, de la y = 24)
const FIGMA_W = 342;
const H = 86;
const BAR_TOP = 24;
const BAR_H = 62;
const RADIUS = BAR_H / 2;
const NOTCH_R = 25; // decupajul (cerc de 50) din bară, în jurul cercului sakura de 44
const NOTCH_CY = 3 + NOTCH_R;
const tabWidth = (count: number) => (count >= 4 ? 72 : 88);
const ICON_TOP_IDLE = 35; // iconul în bară
const ICON_TOP_ACTIVE = 15; // iconul ridicat în cercul sakura

// Arcul de mișcare: un resort moale, fără „sărituri” mari
const SPRING = { damping: 20, stiffness: 190, mass: 0.9 };

const AnimatedPath = Animated.createAnimatedComponent(Path);

/** Centrul tabului i (poate fi și între taburi, în timpul animației), la lățimea w și cu `count` taburi. */
function tabCenter(i: number, w: number, count: number) {
  'worklet';
  const centers = count >= 4 ? [62, 137, 205, 280] : [66, 171, 276];
  const lo = Math.max(0, Math.min(centers.length - 1, Math.floor(i)));
  const hi = Math.min(centers.length - 1, lo + 1);
  const x = centers[lo] + (centers[hi] - centers[lo]) * (i - lo);
  return (x / FIGMA_W) * w;
}

/**
 * Conturul barei: pastilă cu un decupaj rotund deasupra tabului activ (Figma: „Bar (soft notch)”,
 * dreptunghi rotunjit MINUS cerc). Prin decupaj se vede fundalul paginii, ca un inel în jurul cercului.
 */
function barPath(w: number, cx: number) {
  'worklet';
  const dy = BAR_TOP - NOTCH_CY;
  const dx = Math.sqrt(NOTCH_R * NOTCH_R - dy * dy);
  const bottom = BAR_TOP + BAR_H;
  return (
    `M ${RADIUS} ${BAR_TOP} L ${cx - dx} ${BAR_TOP} ` +
    `A ${NOTCH_R} ${NOTCH_R} 0 1 0 ${cx + dx} ${BAR_TOP} L ${w - RADIUS} ${BAR_TOP} ` +
    `A ${RADIUS} ${RADIUS} 0 0 1 ${w - RADIUS} ${bottom} L ${RADIUS} ${bottom} ` +
    `A ${RADIUS} ${RADIUS} 0 0 1 ${RADIUS} ${BAR_TOP} Z`
  );
}

/**
 * Bara de taburi „Sakura 3” din Figma: pastilă plutitoare, cu tabul activ într-un cerc sakura, în decupaj.
 * La schimbarea tabului, decupajul și cercul alunecă împreună, iar iconurile urcă în cerc / coboară în bară.
 */
export function SakuraTabBar({ state, emitter, navigateToTab }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const { width: screenW } = useWindowDimensions();
  const c = useThemeColors();
  const dark = useIsDark();

  const w = Math.min(screenW - 48, 420);
  const routes = state.routes.filter((r) => TABS[r.name]);
  const activeName = state.routes[state.index]?.name;
  const activeIndex = Math.max(
    0,
    routes.findIndex((r) => r.name === activeName),
  );

  // Poziția animată a tabului activ (0, 1, 2 și valorile dintre ele în timpul mișcării)
  const position = useSharedValue(activeIndex);
  useEffect(() => {
    position.value = withSpring(activeIndex, SPRING);
  }, [activeIndex, position]);

  const count = routes.length;
  const notchProps = useAnimatedProps(() => ({ d: barPath(w, tabCenter(position.value, w, count)) }));
  const circleStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: tabCenter(position.value, w, count) - 22 }],
  }));

  return (
    <View
      pointerEvents="box-none"
      className="absolute self-center"
      style={{ bottom: Math.max(insets.bottom - 8, 12), width: w, height: H }}>
      <Svg width={w} height={H} style={{ position: 'absolute' }} pointerEvents="none">
        <AnimatedPath animatedProps={notchProps} fill={c.paperRaised} stroke={c.line} strokeWidth={1} />
      </Svg>

      {/* Cercul sakura: unul singur, care alunecă de la un tab la altul */}
      <Animated.View
        pointerEvents="none"
        style={[
          { position: 'absolute', top: 4, left: 0, width: 44, height: 44, borderRadius: 22, backgroundColor: c.sakura },
          circleStyle,
        ]}
      />

      {routes.map((route, i) => (
        <TabItem
          key={route.key}
          index={i}
          meta={TABS[route.name]}
          name={route.name}
          focused={route.name === activeName}
          position={position}
          left={tabCenter(i, w, count) - tabWidth(count) / 2}
          width={tabWidth(count)}
          colors={{
            idle: c.inkMuted,
            label: c.ink,
            // Iconul de pe cercul sakura: inima e momiji ziua; noaptea, iconurile active sunt închise (Yoru)
            active: dark ? c.paper : route.name === 'favorites' ? c.momijiInk : c.ink,
          }}
          onPress={() => {
            const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
            if (route.name !== activeName && !event.defaultPrevented) navigateToTab(route.key);
          }}
        />
      ))}
    </View>
  );
}

type TabItemProps = {
  index: number;
  name: string;
  meta: TabMeta;
  focused: boolean;
  position: SharedValue<number>;
  left: number;
  width: number;
  colors: { idle: string; active: string; label: string };
  onPress: () => void;
};

/** Un tab: iconul urcă în cercul sakura și eticheta se îngroașă pe măsură ce cercul ajunge la el. */
function TabItem({ index, meta, focused, position, left, width, colors, onPress }: TabItemProps) {
  const { t } = useTranslation();
  const label = t(meta.labelKey);
  // 1 = tabul e activ, 0 = inactiv; între ele în timpul animației
  const iconStyle = useAnimatedStyle(() => {
    const t = interpolate(Math.abs(position.value - index), [0, 1], [1, 0], 'clamp');
    return { transform: [{ translateY: interpolate(t, [0, 1], [ICON_TOP_IDLE, ICON_TOP_ACTIVE]) }] };
  });
  const activeOpacity = useAnimatedStyle(() => ({
    opacity: interpolate(Math.abs(position.value - index), [0, 0.6], [1, 0], 'clamp'),
  }));
  const idleOpacity = useAnimatedStyle(() => ({
    opacity: interpolate(Math.abs(position.value - index), [0, 0.6], [0, 1], 'clamp'),
  }));

  return (
    <Pressable
      accessibilityRole="tab"
      accessibilityLabel={label}
      accessibilityState={{ selected: focused }}
      onPress={onPress}
      className="absolute items-center"
      style={{ left, top: 0, width, height: H }}>
      {/* Iconul: varianta inactivă (gri) și cea activă (pe sakura) se înlocuiesc lin */}
      <Animated.View style={[{ position: 'absolute', top: 0, width: 22, height: 22 }, iconStyle]}>
        <Animated.View style={[{ position: 'absolute' }, idleOpacity]}>
          <Ionicons name={meta.icon} size={22} color={colors.idle} />
        </Animated.View>
        <Animated.View style={[{ position: 'absolute' }, activeOpacity]}>
          <Ionicons name={meta.iconActive} size={22} color={colors.active} />
        </Animated.View>
      </Animated.View>

      {/* Eticheta: gri subțire ↔ cerneală îngroșată. Ambele variante ocupă toată lățimea tabului,
          ca varianta îngroșată (mai lată) să nu se rupă pe două rânduri („Acas / ă”). */}
      <View style={{ position: 'absolute', top: 62, left: 0, right: 0, height: 14 }}>
        <Animated.Text
          numberOfLines={1}
          style={[
            {
              position: 'absolute',
              left: 0,
              right: 0,
              textAlign: 'center',
              fontFamily: 'Inter_500Medium',
              fontSize: 11,
              color: colors.idle,
            },
            idleOpacity,
          ]}>
          {label}
        </Animated.Text>
        <Animated.Text
          numberOfLines={1}
          style={[
            {
              position: 'absolute',
              left: 0,
              right: 0,
              textAlign: 'center',
              fontFamily: 'Inter_600SemiBold',
              fontSize: 11,
              color: colors.label,
            },
            activeOpacity,
          ]}>
          {label}
        </Animated.Text>
      </View>
    </Pressable>
  );
}
