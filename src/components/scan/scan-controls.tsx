import { Ionicons } from '@expo/vector-icons';
import type { FlashMode } from 'expo-camera';
import { useEffect } from 'react';
import { Pressable, Text, View } from 'react-native';
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { ReadarMark } from '@/components/readar/readar-mark';
import { palette } from '@/theme/colors';

// Ecranul de scanare e mereu „de noapte” (Figma → Flow 02: panou Yoru peste cameră)
export const SCAN = {
  bg: palette.dark.paper, // #0d1828
  raised: palette.dark.paperRaised, // #14243d
  cream: palette.light.paper, // #f4ede8
  muted: palette.dark.inkMuted, // #a9b4c8
  sakura: palette.light.sakura,
  indigo: palette.light.indigo,
};

/** Buton rotund de 44, pe fundal închis translucid (închidere, blitz). */
export function RoundButton({
  icon,
  label,
  onPress,
  badge,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  onPress: () => void;
  badge?: string;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      hitSlop={8}
      style={({ pressed }) => ({
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: SCAN.bg,
        opacity: pressed ? 0.7 : 0.85,
        alignItems: 'center',
        justifyContent: 'center',
      })}>
      <Ionicons name={icon} size={20} color={SCAN.cream} />
      {badge && (
        <Text
          style={{
            position: 'absolute',
            right: 9,
            bottom: 9,
            fontFamily: 'Inter_500Medium',
            fontSize: 9,
            color: SCAN.cream,
          }}>
          {badge}
        </Text>
      )}
    </Pressable>
  );
}

/** Pictograma și eticheta blitzului: auto → pornit → oprit. */
export function flashIcon(mode: FlashMode): { icon: keyof typeof Ionicons.glyphMap; badge?: string } {
  if (mode === 'on') return { icon: 'flash' };
  if (mode === 'off') return { icon: 'flash-off-outline' };
  return { icon: 'flash-outline', badge: 'A' };
}

/** Declanșatorul: floarea Readar într-un disc crem, cu un inel în jur (Figma → „Shutter — Readar mark”). */
export function Shutter({ onPress, disabled, label }: { onPress: () => void; disabled?: boolean; label: string }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => ({
        width: 88,
        height: 88,
        borderRadius: 44,
        borderWidth: 2,
        borderColor: SCAN.cream,
        alignItems: 'center',
        justifyContent: 'center',
        opacity: disabled ? 0.5 : 1,
        transform: [{ scale: pressed ? 0.94 : 1 }],
      })}>
      <View
        style={{
          width: 72,
          height: 72,
          borderRadius: 36,
          backgroundColor: SCAN.cream,
          alignItems: 'center',
          justifyContent: 'center',
        }}>
        <ReadarMark size={46} color={SCAN.indigo} foldColor={palette.light.momiji} />
      </View>
    </Pressable>
  );
}

/** Comutatorul OCR | TEXT, cu punctul sakura sub modul activ. */
export function ModeSwitch<T extends string>({
  modes,
  value,
  onChange,
}: {
  modes: { id: T; label: string }[];
  value: T;
  onChange: (id: T) => void;
}) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 48 }} accessibilityRole="tablist">
      {modes.map((m) => {
        const active = m.id === value;
        return (
          <Pressable
            key={m.id}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            onPress={() => onChange(m.id)}
            hitSlop={12}
            style={{ alignItems: 'center' }}>
            <Text
              style={{
                fontFamily: active ? 'Inter_600SemiBold' : 'Inter_500Medium',
                fontSize: 12,
                letterSpacing: 2.9,
                color: active ? SCAN.cream : SCAN.muted,
              }}>
              {m.label}
            </Text>
            <View
              style={{
                marginTop: 7,
                width: 4,
                height: 4,
                borderRadius: 2,
                backgroundColor: active ? SCAN.sakura : 'transparent',
              }}
            />
          </Pressable>
        );
      })}
    </View>
  );
}

/** Cadrul de încadrare a paginii: patru colțuri sakura cu puncte crem (Figma → colțurile paginii detectate). */
export function FrameGuide({ width, height }: { width: number; height: number }) {
  const corner = (style: object) => (
    <View style={[{ position: 'absolute', width: 28, height: 28, borderColor: SCAN.sakura }, style]} />
  );
  const dot = (style: object) => (
    <View
      style={[
        {
          position: 'absolute',
          width: 12,
          height: 12,
          borderRadius: 6,
          backgroundColor: SCAN.cream,
          borderWidth: 2,
          borderColor: SCAN.sakura,
        },
        style,
      ]}
    />
  );
  return (
    <View pointerEvents="none" style={{ width, height }}>
      <View style={{ position: 'absolute', inset: 0, backgroundColor: SCAN.sakura, opacity: 0.08, borderRadius: 4 }} />
      {corner({ top: 0, left: 0, borderTopWidth: 2, borderLeftWidth: 2 })}
      {corner({ top: 0, right: 0, borderTopWidth: 2, borderRightWidth: 2 })}
      {corner({ bottom: 0, left: 0, borderBottomWidth: 2, borderLeftWidth: 2 })}
      {corner({ bottom: 0, right: 0, borderBottomWidth: 2, borderRightWidth: 2 })}
      {dot({ top: -6, left: -6 })}
      {dot({ top: -6, right: -6 })}
      {dot({ bottom: -6, left: -6 })}
      {dot({ bottom: -6, right: -6 })}
    </View>
  );
}

/**
 * „Recunosc textul…” (Figma → „Flow 03”): rânduri sakura care se aprind pe rând peste pagină,
 * cât timp citim poza. Stau în același cadru ca FrameGuide.
 */
export function ReadingLines({ width, height }: { width: number; height: number }) {
  const rows = [0.86, 0.94, 0.9, 0.8, 0.92, 0.7];
  return (
    <View
      pointerEvents="none"
      style={{ width, height, paddingHorizontal: width * 0.1, paddingTop: height * 0.16, gap: height * 0.045 }}>
      {rows.map((w, i) => (
        <ReadingLine key={i} index={i} width={w} />
      ))}
    </View>
  );
}

function ReadingLine({ index, width }: { index: number; width: number }) {
  const on = useSharedValue(0.15);
  useEffect(() => {
    on.value = withDelay(
      index * 160,
      withRepeat(withSequence(withTiming(0.75, { duration: 520 }), withTiming(0.15, { duration: 720 })), -1),
    );
    return () => cancelAnimation(on);
  }, [index, on]);
  const style = useAnimatedStyle(() => ({ opacity: on.value }));
  return (
    <Animated.View
      style={[{ height: 8, width: `${width * 100}%`, borderRadius: 2, backgroundColor: SCAN.sakura }, style]}
    />
  );
}

/**
 * Butonul principal al ecranului de scanare, cu culori fixe (ecranul are aceleași culori ziua și noaptea):
 * cream = pastilă crem pe panoul închis; indigo = pastilă indigo pe foaia de hârtie (TEXT).
 */
export function ScanButtonPill({
  label,
  onPress,
  tone = 'cream',
  disabled = false,
}: {
  label: string;
  onPress: () => void;
  tone?: 'cream' | 'indigo';
  disabled?: boolean;
}) {
  const cream = tone === 'cream';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => ({
        height: 56,
        borderRadius: 28,
        backgroundColor: cream ? (pressed ? SCAN.sakura : SCAN.cream) : pressed ? palette.light.fold : SCAN.indigo,
        opacity: disabled ? 0.4 : 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 10,
      })}>
      {!cream && <ReadarMark size={16} color={SCAN.cream} foldColor={SCAN.sakura} />}
      <Text
        style={{
          fontFamily: 'Inter_500Medium',
          fontSize: 15,
          letterSpacing: 0.3,
          color: cream ? SCAN.indigo : SCAN.cream,
        }}>
        {label}
      </Text>
    </Pressable>
  );
}
