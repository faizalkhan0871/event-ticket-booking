import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import { createRequest, type Request } from '../api/client';
import type { Session, User } from '../types';

const STORAGE_KEY = 'session';

interface Auth {
  user: User | null;
  /** Performs API calls on behalf of the current session. */
  request: Request;
  signIn: (path: 'login' | 'register', body: unknown) => Promise<void>;
  signOut: () => void;
}

const AuthContext = createContext<Auth | null>(null);

function readSession(): Session | null {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null');
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState(readSession);

  const value = useMemo<Auth>(() => {
    const signOut = () => {
      localStorage.removeItem(STORAGE_KEY);
      setSession(null);
    };
    return {
      user: session?.user ?? null,
      request: createRequest(session?.token, signOut),
      signOut,
      signIn: async (path, body) => {
        const next = await createRequest()<Session>(`/auth/${path}`, { method: 'POST', body });
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        setSession(next);
      },
    };
  }, [session]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): Auth {
  const auth = useContext(AuthContext);
  if (!auth) throw new Error('useAuth must be used inside AuthProvider');
  return auth;
}
