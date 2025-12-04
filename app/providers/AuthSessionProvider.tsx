'use client';

import type { ReactNode } from 'react';
import { SessionProvider } from '@/context/SessionContext';

interface AuthSessionProviderProps {
  children: ReactNode;
}

/**
 * AuthSessionProvider
 *
 * For now this is a thin wrapper around our internal SessionProvider.
 * Later, if you plug in real auth (Supabase, NextAuth, custom JWT),
 * you can update this one place and the rest of the app keeps working.
 */
export default function AuthSessionProvider({
  children,
}: AuthSessionProviderProps) {
  return <SessionProvider>{children}</SessionProvider>;
}
