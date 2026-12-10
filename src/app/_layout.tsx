import '@/global.css';

import {
  EBGaramond_400Regular,
  EBGaramond_400Regular_Italic,
  EBGaramond_600SemiBold,
} from '@expo-google-fonts/eb-garamond';
import { Inter_300Light, Inter_400Regular, Inter_500Medium, Inter_600SemiBold } from '@expo-google-fonts/inter';
import { NotoSerifJP_500Medium } from '@expo-google-fonts/noto-serif-jp';
import { useFonts } from 'expo-font';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider, type Theme } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useColorScheme } from 'react-native';

import { ReadarSplash } from '@/components/readar-splash';
import { AuthProvider, useAuth } from '@/context/auth-context';
import { useLanguageReady } from '@/i18n';
import { palette } from '@/theme/colors';

SplashScreen.preventAutoHideAsync();

// Tema navigației cu culorile Readar (fundalul dintre ecrane, la tranziții): Washi ziua, Yoru noaptea
const navTheme = (dark: boolean): Theme => {
  const base = dark ? DarkTheme : DefaultTheme;
  const c = palette[dark ? 'dark' : 'light'];
  return {
    ...base,
    colors: { ...base.colors, background: c.paper, card: c.paper, text: c.ink, border: c.line, primary: c.ink },
  };
};

export default function RootLayout() {
  const colorScheme = useColorScheme();

  // Fonturile Readar, încărcate o singură dată pentru toată aplicația
  const [fontsLoaded, fontError] = useFonts({
    EBGaramond_400Regular,
    EBGaramond_400Regular_Italic,
    EBGaramond_600SemiBold,
    Inter_300Light,
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    NotoSerifJP_500Medium,
  });

  // Limba aleasă înainte (Cont → Limbă), citită de pe telefon înainte de primul ecran
  const languageReady = useLanguageReady();

  // Splash-ul rămâne vizibil până se încarcă fonturile și limba
  if ((!fontsLoaded && !fontError) || !languageReady) return null;

  return (
    <ThemeProvider value={navTheme(colorScheme === 'dark')}>
      {/* Ceasul și bateria: închise ziua, deschise noaptea */}
      <StatusBar style="auto" />
      <AuthProvider>
        <RootNavigator />
      </AuthProvider>
      <ReadarSplash />
    </ThemeProvider>
  );
}

/**
 * Rutele, împărțite după sesiune:
 * - logat: aplicația (tabs)
 * - nelogat: ecranul de bun venit și „Bine ai revenit”
 * - mereu: onboarding-ul (contul se creează la jumătatea lui), „Parolă nouă” și pagina de componente
 * Când sesiunea se schimbă, Expo Router mută singur utilizatorul pe primul ecran permis.
 */
function RootNavigator() {
  const { session, loading } = useAuth();

  // Cât citim sesiunea salvată, nu arătăm nimic (splash-ul e deasupra)
  if (loading) return null;

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Protected guard={!!session}>
        <Stack.Screen name="(tabs)" options={{ gestureEnabled: false }} />
        <Stack.Screen name="account-settings" />
        <Stack.Screen name="account-name" />
        <Stack.Screen name="account-language" />
        {/* Camera se deschide de jos, pe tot ecranul */}
        <Stack.Screen name="scan" options={{ presentation: 'fullScreenModal', animation: 'slide_from_bottom' }} />
        {/* Rezultatul scanării (Flow 05) apare peste cameră, încet */}
        <Stack.Screen name="scan-result" options={{ animation: 'fade' }} />
      </Stack.Protected>

      {/* Prima pagină: mereu disponibilă; te trimite singură pe Acasă dacă ești logată */}
      <Stack.Screen name="index" />

      <Stack.Protected guard={!session}>
        <Stack.Screen name="welcome-back" />
        <Stack.Screen name="forgot-password" />
      </Stack.Protected>

      <Stack.Screen name="onboarding" />
      {/* Din linkul de resetare: ești logată, dar trebuie să rămâi aici până alegi parola */}
      <Stack.Screen name="reset-password" options={{ gestureEnabled: false }} />
      <Stack.Screen name="components" />
    </Stack>
  );
}
