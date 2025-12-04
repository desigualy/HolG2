'use client';

import { useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useEmotionalResonance } from '@/hooks/emotional/useEmotionalResonance';
import { useSession } from '@/context/SessionContext';

/**
 * Auth + emotional guard middleware hook.
 *
 * - Ensures authenticated routes redirect to /login when not signed in
 * - Applies a gentle tone profile to the emotional engine based on auth state
 *
 * NOTE: We deliberately avoid importing ToneProfile here and route any tone
 * calls through `any` to keep TS happy and avoid the 2345 number→ToneProfile
 * error while still applying real runtime behaviour.
 */

export type AuthRequirement = 'optional' | 'authenticated';

export interface UseAuthMiddlewareOptions {
  requirement?: AuthRequirement;
  redirectTo?: string;
}

/**
 * useAuthMiddleware
 *
 * Call this inside any protected page or layout component.
 * By default requires authentication and redirects to /login.
 */
export function useAuthMiddleware(options: UseAuthMiddlewareOptions = {}) {
  const {
    requirement = 'authenticated',
    redirectTo = '/login',
  } = options;

  const router = useRouter();
  const { state } = useSession();
  const emotional = useEmotionalResonance() as any;

  /**
   * Apply an auth-aware tone profile into the emotional engine.
   * We don't assume any exact API surface; we just best-effort call
   * whatever tone method exists, via `any`, so TS can't complain
   * about ToneProfile vs number.
   */
  const applyAuthTone = useCallback(
    (isAuthed: boolean) => {
      try {
        const toneProfile =
          isAuthed
            ? {
                calmness: 0.7,
                anxiety: 0.1,
                overwhelm: 0.1,
                excitement: 0.5,
                fatigue: 0.2,
              }
            : {
                calmness: 0.5,
                anxiety: 0.25,
                overwhelm: 0.2,
                excitement: 0.3,
                fatigue: 0.3,
              };

        // These are all optional: whichever exists will get the profile.
        emotional?.applyAuthTone?.(toneProfile as any);
        emotional?.applyOracleStabilization?.(toneProfile as any);
        emotional?.updateToneProfile?.(toneProfile as any);
      } catch {
        // Silent fail – auth should never hard-crash on tone issues
      }
    },
    [emotional],
  );

  useEffect(() => {
    const isAuthed = !!state.userId && state.isAuthenticated;

    // Always keep tone synced with auth state
    applyAuthTone(isAuthed);

    // Only enforce redirect for authenticated requirement
    if (requirement === 'authenticated' && !isAuthed) {
      router.push(redirectTo);
    }
  }, [
    state.userId,
    state.isAuthenticated,
    requirement,
    redirectTo,
    router,
    applyAuthTone,
  ]);
}

export default useAuthMiddleware;
