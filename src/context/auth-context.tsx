import type { Session, User } from '@supabase/supabase-js';
import * as Linking from 'expo-linking';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { Platform } from 'react-native';

import { createSessionFromUrl } from '@/utils/auth-link';
import { googleSignin } from '@/utils/google-signin';
import { supabase } from '@/utils/supabase';

export type LinkError = 'expired' | 'invalid';

/** Datele pe care le ținem pe contul utilizatorului (user_metadata în Supabase). */
export type ProfileData = { name?: string; genres?: string[] };

type AuthContextValue = {
  session: Session | null;
  user: User | null;
  /** Adevărat până aflăm dacă există o sesiune salvată pe telefon. */
  loading: boolean;
  /** Eroarea din ultimul link de email (expirat / invalid), dacă există; textul e în traduceri (reset.linkError). */
  linkError: LinkError | null;
  clearLinkError: () => void;
  /** Creează contul. Întoarce `needsConfirmation: true` dacă Supabase cere confirmarea emailului. */
  signUpWithEmail: (email: string, password: string, data?: ProfileData) => Promise<{ needsConfirmation: boolean }>;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  /** Login cu Google. Întoarce false dacă utilizatorul a închis fereastra. */
  signInWithGoogle: () => Promise<boolean>;
  updateProfile: (data: ProfileData) => Promise<void>;
  /** Schimbă parola utilizatorului logat (de exemplu după linkul de resetare). */
  updatePassword: (password: string) => Promise<void>;
  /** Trimite emailul de resetare a parolei; linkul din el deschide aplicația pe „Parolă nouă”. */
  forgotPassword: (data: { email: string }) => Promise<void>;
  signOut: () => Promise<void>;
  /** Șterge definitiv contul (funcția `delete_user` din Supabase), apoi deconectează. */
  deleteAccount: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

// Linkurile din emailuri deschid direct aplicația (readarapp://…); se deschid de pe telefonul cu Readar.
// Trebuie să fie în Supabase → Authentication → URL Configuration → Redirect URLs (readarapp://**).
const emailLink = (next: 'welcome-back' | 'reset-password') => Linking.createURL(`/${next}`);

/**
 * Wrapper-ul de autentificare peste toată aplicația: ține sesiunea Supabase
 * și o actualizează singur la login, logout sau reîmprospătare.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [linkError, setLinkError] = useState<LinkError | null>(null);

  // Linkurile din emailuri (confirmare cont, resetare parolă): creează sesiunea din tokenuri.
  // După asta, rutele protejate te duc singure unde trebuie (Home sau „Parolă nouă”).
  useEffect(() => {
    const handle = async (url: string | null) => {
      if (!url) return;
      const result = await createSessionFromUrl(url);
      if (result.kind === 'error') {
        console.warn('[auth] Link din email:', result.code, result.message);
        setLinkError(result.code === 'otp_expired' ? 'expired' : 'invalid');
      }
      if (result.kind === 'session') console.log('[auth] Link din email: sesiune creată', { type: result.type });
    };

    Linking.getInitialURL().then(handle); // aplicația a fost pornită de link
    const sub = Linking.addEventListener('url', ({ url }) => handle(url)); // aplicația era deja deschisă
    return () => sub.remove();
  }, []);

  useEffect(() => {
    // Sesiunea salvată pe telefon (dacă utilizatorul a mai fost logat)
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setLoading(false);
    });

    // Orice schimbare ulterioară: login, logout, token nou
    const { data } = supabase.auth.onAuthStateChange((_event, next) => setSession(next));
    return () => data.subscription.unsubscribe();
  }, []);

  const value: AuthContextValue = {
    session,
    user: session?.user ?? null,
    loading,
    linkError,
    clearLinkError: () => setLinkError(null),

    async signUpWithEmail(email, password, data) {
      const { data: result, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data,
          // Linkul din email deschide aplicația, care te loghează direct (vezi efectul cu Linking)
          emailRedirectTo: emailLink('welcome-back'),
        },
      });
      if (error) throw error;
      // Email deja folosit: Supabase nu dă eroare (din motive de securitate) și nici nu trimite email,
      // dar întoarce un utilizator fără identități
      if (result.user && result.user.identities?.length === 0) throw new Error('User already registered');
      return { needsConfirmation: !result.session };
    },

    async signInWithEmail(email, password) {
      const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
      if (error) throw error;
    },

    async signInWithGoogle() {
      if (Platform.OS === 'web') throw new Error('Login-ul cu Google merge doar în aplicația de pe telefon.');

      console.log('[auth] Google: pornesc login-ul', {
        web: !!process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID,
        ios: !!process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID,
      });
      if (!googleSignin) throw new Error('Google Sign-In unavailable in this build');
      const { GoogleSignin, isSuccessResponse } = googleSignin;
      await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
      const response = await GoogleSignin.signIn();
      if (!isSuccessResponse(response)) return false; // utilizatorul a închis fereastra

      const token = response.data.idToken;
      if (!token) throw new Error('Google nu a trimis tokenul de login.');

      const { error } = await supabase.auth.signInWithIdToken({ provider: 'google', token });
      if (error) throw error;
      return true;
    },

    async updatePassword(password) {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) throw error;
    },

    async updateProfile(data) {
      const { error } = await supabase.auth.updateUser({ data });
      if (error) throw error;
    },

    async forgotPassword(data) {
      const { error } = await supabase.auth.resetPasswordForEmail(data.email.trim(), {
        // readarapp://reset-password (trebuie să fie în Supabase → URL Configuration → Redirect URLs)
        redirectTo: emailLink('reset-password'),
      });
      if (error) throw error;
    },

    async deleteAccount() {
      // Funcția SQL din docs/supabase/delete-user.sql (rulează în Supabase → SQL Editor)
      const { error } = await supabase.rpc('delete_user');
      if (error) throw error;
      await googleSignin?.GoogleSignin.signOut().catch(() => {});
      await supabase.auth.signOut();
    },

    async signOut() {
      await googleSignin?.GoogleSignin.signOut().catch(() => {});
      await supabase.auth.signOut();
    },
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth trebuie folosit în interiorul AuthProvider');
  return value;
}
