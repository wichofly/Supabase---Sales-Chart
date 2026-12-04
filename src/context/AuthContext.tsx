import type { Session } from '@supabase/supabase-js';
import { useEffect, useState, type ReactNode } from 'react';
import type { UserSalesMetrics } from '../types/sales';
import { supabase } from '../utils/supabase';
import { AuthContext } from './useAuth';

type AuthContextProviderProps = {
  children: ReactNode;
};

export function AuthContextProvider({ children }: AuthContextProviderProps) {
  const [session, setSession] = useState<Session | null | undefined>(undefined);
  const [users, setUsers] = useState<UserSalesMetrics[]>([]);

  useEffect(() => {
    // Supabase sends the initial session and any later auth changes.
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, currentSession) => {
      setSession(currentSession);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!session) return;

    async function fetchUsers() {
      try {
        const { data, error } = await supabase
          .from('user_profiles')
          .select(`id, name, account_type`);

        if (error) throw error.message;

        console.log('Fetched users:', data);
        setUsers(data ?? []);
      } catch (error) {
        console.error('Error fetching users:', error);
      }
    }

    fetchUsers();
  }, [session]);

  function signInUser(email: string, password: string) {
    return supabase.auth.signInWithPassword({ email, password });
  }

  function signUpUser(
    name: string,
    email: string,
    password: string,
    accountType: 'admin' | 'rep',
  ) {
    return supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          name,
          account_type: accountType,
        },
      },
    });
  }

  function signOutUser() {
    return supabase.auth.signOut();
  }

  return (
    <AuthContext.Provider
      value={{
        session,
        users,
        signInUser,
        signUpUser,
        signOutUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
