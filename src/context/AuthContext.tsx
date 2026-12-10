// src/context/AuthContext.tsx
// Holds the logged-in session (user id + token) for the whole app and saves
// it in the phone's secure storage, so it survives closing the app.

import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import * as SecureStore from 'expo-secure-store';

export interface Session {
  userId: string;
  token: string;
}

interface AuthContextValue {
  session: Session | null; // null means logged out
  loading: boolean;        // true while we check storage at app launch
  signIn: (session: Session) => Promise<void>;
  signOut: () => Promise<void>;
}

const STORAGE_KEY = 'surfcoach_session';

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  // Runs once at launch: restore a saved session if there is one.
  useEffect(() => {
    (async () => {
      try {
        const saved = await SecureStore.getItemAsync(STORAGE_KEY);
        if (saved) setSession(JSON.parse(saved));
      } catch {
        // Unreadable storage just means "logged out".
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const signIn = async (next: Session) => {
    await SecureStore.setItemAsync(STORAGE_KEY, JSON.stringify(next));
    setSession(next); // the navigator reacts to this and swaps screens
  };

  const signOut = async () => {
    await SecureStore.deleteItemAsync(STORAGE_KEY);
    setSession(null);
  };

  return (
    <AuthContext.Provider value={{ session, loading, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}