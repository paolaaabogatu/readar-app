import { createContext, useContext, useState, type ReactNode } from 'react';

export type SignInMethod = 'email' | 'apple' | 'google';

type OnboardingState = {
  name: string;
  method: SignInMethod;
  email: string;
  genres: string[];
  /** Contul e creat, dar Supabase așteaptă confirmarea emailului. */
  needsConfirmation: boolean;
};

type OnboardingContextValue = OnboardingState & {
  update: (patch: Partial<OnboardingState>) => void;
};

const OnboardingContext = createContext<OnboardingContextValue | null>(null);

/** Ține minte ce alege utilizatorul pe parcursul onboarding-ului (nume, metodă, genuri). */
export function OnboardingProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<OnboardingState>({
    name: '',
    method: 'email',
    email: '',
    genres: [],
    needsConfirmation: false,
  });

  return (
    <OnboardingContext.Provider value={{ ...state, update: (patch) => setState((s) => ({ ...s, ...patch })) }}>
      {children}
    </OnboardingContext.Provider>
  );
}

export function useOnboarding() {
  const value = useContext(OnboardingContext);
  if (!value) throw new Error('useOnboarding trebuie folosit în interiorul OnboardingProvider');
  return value;
}
