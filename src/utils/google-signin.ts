import { Platform, TurboModuleRegistry } from 'react-native';

type GoogleSigninModule = typeof import('@react-native-google-signin/google-signin');

/**
 * Pachetul Google Sign-In e nativ: există doar într-un build făcut după ce l-am instalat.
 * Îl încărcăm doar dacă e în aplicație. Altfel aplicația ar cădea la pornire cu
 * „TurboModuleRegistry.getEnforcing(...): 'RNGoogleSignin' could not be found”
 * (de exemplu în Expo Go sau într-un APK / build vechi). Fără el, doar butonul Google nu merge.
 */
function load(): GoogleSigninModule | null {
  if (Platform.OS === 'web') return null;
  try {
    if (!TurboModuleRegistry.get('RNGoogleSignin')) {
      console.warn(
        '[auth] Google Sign-In lipsește din build. Fă un build nou: npx expo run:ios (sau EAS pentru Android).',
      );
      return null;
    }
    return require('@react-native-google-signin/google-signin') as GoogleSigninModule;
  } catch {
    return null;
  }
}

export const googleSignin = load();

// Client ID-urile Google (nu sunt secrete), din .env.local
googleSignin?.GoogleSignin.configure({
  webClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID,
  iosClientId: process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID,
});
