'use client';

import React, {
  createContext,
  useContext,
  useState,
  type ReactNode,
} from 'react';

export interface SessionData {
  userId: string | null;
  email?: string | null;
  name?: string | null;
}

export type SessionStatus = 'loading' | 'authenticated' | 'unauthenticated';

export interface SessionContextValue {
  session: SessionData | null;
  status: SessionStatus;
}

/**
 * Internal context.
 * Note: we intentionally allow "undefined" and have the hook
 * provide a safe fallback rather than throwing during SSR/export.
 */
const SessionContext = createContext<SessionContextValue | undefined>(
  undefined
);

interface SessionProviderProps {
  children: ReactNode;
}

/**
 * Very lightweight session provider for now.
 * You can later hydrate this from Supabase / JWT / whatever.
 */
export function SessionProvider({ children }: SessionProviderProps) {
  const [value] = useState<SessionContextValue>({
    session: null,
    status: 'unauthenticated',
  });

  return (
    <SessionContext.Provider value={value}>
      {children}
    </SessionContext.Provider>
  );
}

/**
 * Safe hook:
 * - If wrapped in SessionProvider → returns real context.
 * - If NOT wrapped (e.g. during prerender) → returns a
 *   safe "unauthenticated" fallback instead of throwing.
 */
export function useSession(): SessionContextValue {
  const ctx = useContext(SessionContext);

  if (!ctx) {
    // Fallback so "useSession must be used within a SessionProvider"
    // never kills prerendering again.
    return {
      session: null,
      status: 'unauthenticated',
    };
  }

  return ctx;
}
