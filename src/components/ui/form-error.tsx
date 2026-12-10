import { Text } from 'react-native';

type Props = {
  /** Mesajul de eroare. Fără mesaj, componenta nu apare. */
  message?: string | null;
  className?: string;
};

/** Mesaj de eroare sub un formular (momiji închis), anunțat și de cititorul de ecran. */
export function FormError({ message, className }: Props) {
  if (!message) return null;
  return (
    <Text
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
      className={`font-sans text-helper text-momiji-ink ${className ?? ''}`}>
      {message}
    </Text>
  );
}
