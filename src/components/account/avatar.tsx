import { Text, View } from 'react-native';

type Props = {
  /** Numele; afișăm prima literă. */
  name?: string | null;
  /** Diametrul (Figma: 52 în profil, 64 în Setări cont). */
  size?: number;
  className?: string;
};

/** Avatarul cu inițiala, în cercul de cerneală (indigo ziua, crem noaptea). */
export function Avatar({ name, size = 52, className }: Props) {
  const initial = (name?.trim()[0] ?? '?').toUpperCase();

  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      className={`items-center justify-center rounded-full bg-ink ${className ?? ''}`}
      style={{ width: size, height: size }}>
      <Text className="font-display text-paper" style={{ fontSize: size * 0.46, lineHeight: size * 0.6 }}>
        {initial}
      </Text>
    </View>
  );
}
