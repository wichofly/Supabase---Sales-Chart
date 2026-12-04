import type {
  AuthError,
  AuthResponse,
  AuthTokenResponsePassword,
  Session,
} from '@supabase/supabase-js';
import { createContext, useContext } from 'react';
import type { UserSalesMetrics } from '../types/sales';

type AuthContextValue = {
  // undefined: loading, null: signed out, Session: signed in.
  session: Session | null | undefined;
  signInUser: (
    email: string,
    password: string,
  ) => Promise<AuthTokenResponsePassword>;
  signUpUser: (
    name: string,
    email: string,
    password: string,
    accountType: 'admin' | 'rep',
  ) => Promise<AuthResponse>;
  signOutUser: () => Promise<{ error: AuthError | null }>;
  users: UserSalesMetrics[];
};

export const AuthContext = createContext<AuthContextValue | null>(null);

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (context === null) {
    throw new Error('useAuth must be used within AuthContextProvider');
  }

  return context;
};
