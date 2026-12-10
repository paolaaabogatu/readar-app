import { useColorScheme } from 'react-native';

/**
 * Culorile Readar din Design System (Figma → 01 · Colour): Washi (zi) și Yoru (noapte).
 * Aceleași valori sunt și în src/global.css, ca variabile pentru clasele Tailwind (bg-paper, text-ink…).
 * Aici sunt pentru locurile unde trebuie o culoare în JS: SVG, iconițe, cursor, ActivityIndicator.
 */
export const palette = {
  light: {
    paper: '#f4ede8',
    paperRaised: '#fbf8f5',
    mist: '#f2f2f2',
    line: '#e3dcd6',
    ink: '#0b2a52',
    inkMuted: '#55607a',
    inkWhisper: '#c2b9b0',
    indigo: '#0b2a52',
    fold: '#2f5d93',
    onBrand: '#f4ede8',
    sakura: '#f2b3bf',
    momiji: '#d98484',
    momijiInk: '#a3474d',
    matcha: '#bad9d0',
    kinako: '#8c715a',
    kinakoInk: '#6b533e',
  },
  dark: {
    paper: '#0d1828',
    paperRaised: '#14243d',
    mist: '#1b2d4a',
    line: '#2a3d5e',
    ink: '#f4ede8',
    inkMuted: '#a9b4c8',
    inkWhisper: '#3c4e6c',
    indigo: '#8fb0dd',
    fold: '#6e95cc',
    onBrand: '#0d1828',
    sakura: '#f2b3bf',
    momiji: '#e39a9a',
    momijiInk: '#f2b3bf',
    matcha: '#bad9d0',
    kinako: '#c4a98f',
    kinakoInk: '#d9c2ab',
  },
} as const;

export type ThemeColors = { [K in keyof (typeof palette)['light']]: string };

/** Culorile temei curente (după setarea telefonului: zi sau noapte). */
export function useThemeColors(): ThemeColors {
  return palette[useColorScheme() === 'dark' ? 'dark' : 'light'];
}

/** Adevărat când telefonul e pe modul întunecat (Yoru). */
export function useIsDark() {
  return useColorScheme() === 'dark';
}
