import AsyncStorage from '@react-native-async-storage/async-storage';
import i18n from 'i18next';
import { useEffect, useState } from 'react';
import { initReactI18next, useTranslation } from 'react-i18next';

import en from './en';
import ro from './ro';

/** Limbile aplicației. Pentru una nouă: un fișier ca en.ts + o intrare aici. */
export const LANGUAGES = [
  { code: 'ro', name: 'Română' },
  { code: 'en', name: 'English' },
] as const;
export type Language = (typeof LANGUAGES)[number]['code'];

const STORAGE_KEY = 'readar.language';

/** Limba telefonului, dacă o avem; altfel română. (Intl merge fără pachet nativ.) */
function deviceLanguage(): Language {
  try {
    const locale = Intl.DateTimeFormat().resolvedOptions().locale ?? 'ro';
    return locale.toLowerCase().startsWith('en') ? 'en' : 'ro';
  } catch {
    return 'ro';
  }
}

i18n.use(initReactI18next).init({
  resources: { ro: { translation: ro }, en: { translation: en } },
  lng: deviceLanguage(),
  fallbackLng: 'ro',
  interpolation: { escapeValue: false }, // React escapează deja
  returnNull: false,
});

/** Încarcă limba aleasă înainte (din Cont → Limbă). Gata = poate fi afișată aplicația. */
export function useLanguageReady() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((saved) => {
        if (saved && LANGUAGES.some((l) => l.code === saved)) return i18n.changeLanguage(saved);
      })
      .catch(() => {})
      .finally(() => setReady(true));
  }, []);
  return ready;
}

/** Limba curentă și schimbarea ei (se aplică imediat și se ține minte pe telefon). */
export function useLanguage() {
  const { i18n: instance } = useTranslation();
  const language = (instance.resolvedLanguage ?? 'ro') as Language;
  const setLanguage = async (code: Language) => {
    await instance.changeLanguage(code);
    await AsyncStorage.setItem(STORAGE_KEY, code).catch(() => {});
  };
  return { language, setLanguage, name: LANGUAGES.find((l) => l.code === language)?.name ?? 'Română' };
}

export default i18n;
