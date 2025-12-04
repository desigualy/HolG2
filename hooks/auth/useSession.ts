// hooks/auth/useSession.ts
// Auth/session hook entry point.
//
// This replaces the previous AUTO-GENERATED STUB and simply delegates
// to the SessionContext hook so everything stays in sync with the
// canonical session model.

import {
  useSession as useSessionFromContext,
  type SessionContextValue,
  type SessionData,
  type SessionStatus,
} from '@/context/SessionContext';

export type { SessionContextValue, SessionData, SessionStatus };

/**
 * useSession
 *
 * Convenience wrapper around the SessionContext hook so existing
 * imports from "@/hooks/auth/useSession" keep working.
 */
export const useSession = useSessionFromContext;

export default useSessionFromContext;
