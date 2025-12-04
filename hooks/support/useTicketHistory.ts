// hooks/support/useTicketHistory.ts
'use client';

import { useState, useEffect, useCallback } from 'react';
import { useSession } from '@/context/SessionContext';
import { useEmotionalResonanceContext } from '@/context/EmotionalResonanceContext';
import { fetchTicketHistory } from '@/lib/support';

// FIXED — emotionalTruncate uses DEFAULT EXPORT
import handleErrorGracefully from '@/utils/emotionalTruncate';

// Local TicketHistory shape
export interface TicketHistory {
  id: string;
  subject: string;
  status: string;
  createdAt: string;
  updatedAt?: string;
  [key: string]: any;
}

const MAX_RETRIES = 3;
const RETRY_DELAY = 1500;

export const useTicketHistory = () => {
  // Session
  const rawSession = useSession() as any;
  const sessionToken: string | undefined = rawSession?.sessionToken;
  const soulprint: string | undefined = rawSession?.soulprint;

  // Emotional resonance hook (from context wrapper)
  const resonance = useEmotionalResonanceContext() as any;

  const currentResonance: number =
    typeof resonance?.currentResonance === 'number'
      ? resonance.currentResonance
      : 0.5;

  const registerHealEvent: (event: string, payload?: any) => void =
    typeof resonance?.registerHealEvent === 'function'
      ? resonance.registerHealEvent
      : () => {};

  // Local state
  const [tickets, setTickets] = useState<TicketHistory[] | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  const fetchTickets = useCallback(async (): Promise<void> => {
    if (!sessionToken || !soulprint) {
      setError('Session integrity not maintained');
      registerHealEvent('session_verification_failure');
      return;
    }

    const delay = currentResonance < 0.3 ? 2000 : 500;

    try {
      await new Promise(resolve => setTimeout(resolve, delay));
      setLoading(true);

      const data = await fetchTicketHistory({
        sessionToken,
        soulprint,
        resonance: currentResonance,
      });

      setTickets(data as TicketHistory[]);
      setError(null);
      setRetryCount(0);
    } catch (err: unknown) {
      const graceful = handleErrorGracefully as unknown as (
        error: unknown,
        context: string,
        meta?: any
      ) => { userMessage: string; code?: string };

      const handledError = graceful(err, 'ticket_history', { silent: true });

      if (retryCount < MAX_RETRIES) {
        setTimeout(() => {
          setRetryCount(prev => prev + 1);
          void fetchTickets();
        }, RETRY_DELAY);
      } else {
        setError(handledError.userMessage);
        registerHealEvent('ticket_history_load_failure', {
          errorCode: handledError.code,
        });

        // DogsBod-i fallback (safe)
        import('@/services/DogsBod-i')
          .then(mod => {
            const anyMod = mod as any;
            if (typeof anyMod.queueBackgroundFetch === 'function') {
              anyMod.queueBackgroundFetch('ticketHistory', soulprint);
            }
          })
          .catch(err => {
            console.warn('[DogsBod-i] Fallback load failed:', err);
          });
      }
    } finally {
      setLoading(false);
    }
  }, [
    sessionToken,
    soulprint,
    currentResonance,
    retryCount,
    registerHealEvent,
  ]);

  // Initial load
  useEffect(() => {
    if (currentResonance < 0.2) {
      const interval = setInterval(() => {
        if (currentResonance >= 0.2) {
          clearInterval(interval);
          void fetchTickets();
        }
      }, 1000);
      return () => clearInterval(interval);
    }

    void fetchTickets();
  }, [fetchTickets, currentResonance]);

  // Auto-refresh when resonance improves
  useEffect(() => {
    if (error && currentResonance > 0.7) {
      void fetchTickets();
    }
  }, [error, currentResonance, fetchTickets]);

  return {
    tickets,
    loading,
    error,
    refresh: fetchTickets,
    resonanceState: currentResonance,
  };
};
