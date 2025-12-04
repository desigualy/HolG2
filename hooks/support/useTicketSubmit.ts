'use client';

import { useState, useCallback, useEffect, useRef } from 'react';
import { useSession } from '@/context/SessionContext';

// ✅ Emotional resonance hook (no context object export)
import { useEmotionalResonanceContext } from '@/context/EmotionalResonanceContext';

import { submitTicket } from '@/lib/support';

// Local ticket shape to avoid value-as-type problems
export interface NewTicketData {
  subject: string;
  message: string;
  category: 'booking' | 'payment' | 'technical' | 'other'; // updated to match the expected type
  urgency?: 1 | 2 | 3 | 4 | 5; // updated to restrict urgency to literal values
  [key: string]: any;
}

const MAX_RETRIES = 3;
const RETRY_DELAYS = [1000, 3000, 5000];

// Local helper to replace neurodiverseTime()
// Maps resonance (0–1) into a delay between minDelay and maxDelay.
// Lower resonance ⇒ longer delay (more gentle).
function computeNeurodiverseDelay(
  resonance: number,
  minDelay = 300,
  maxDelay = 1500,
): number {
  const clamped =
    typeof resonance === 'number' && Number.isFinite(resonance)
      ? Math.min(Math.max(resonance, 0), 1)
      : 0.5;

  const inverted = 1 - clamped; // stressed/low resonance → closer to 1
  return Math.round(minDelay + (maxDelay - minDelay) * inverted);
}

// Error normaliser
function normalizeError(err: unknown): { userMessage: string; code?: string } {
  let userMessage = 'Something went wrong while submitting your ticket.';
  let code: string | undefined;

  if (err && typeof err === 'object') {
    const anyErr = err as any;
    if (typeof anyErr.userMessage === 'string') {
      userMessage = anyErr.userMessage;
    } else if (typeof anyErr.message === 'string') {
      userMessage = anyErr.message;
    }
    if (typeof anyErr.code === 'string') {
      code = anyErr.code;
    } else if (typeof anyErr.name === 'string') {
      code = anyErr.name;
    }
  }

  return { userMessage, code };
}

export const useTicketSubmit = () => {
  // Session
  const rawSession = useSession() as any;
  const sessionToken: string | undefined = rawSession?.sessionToken;
  const soulprint: string | undefined = rawSession?.soulprint;

  // Emotional resonance – use the hook, not a context object
  const resonanceContext = useEmotionalResonanceContext() as any;

  const currentResonance: number =
    typeof resonanceContext?.currentResonance === 'number'
      ? resonanceContext.currentResonance
      : 0.5;

  const registerHealEvent: (event: string, payload?: any) => void =
    typeof resonanceContext?.registerHealEvent === 'function'
      ? resonanceContext.registerHealEvent
      : () => {};

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);
  const [ticketId, setTicketId] = useState<string | null>(null);

  const retryCountRef = useRef(0);
  const ticketDataRef = useRef<NewTicketData | null>(null);

  // Reset error when user calms down
  useEffect(() => {
    if (submitError && currentResonance > 0.8) {
      setSubmitError(null);
    }
  }, [submitError, currentResonance]);

  const executeSubmission = useCallback(async (): Promise<void> => {
    if (!ticketDataRef.current || !sessionToken || !soulprint) return;

    try {
      setIsSubmitting(true);

      // Use local delay helper instead of neurodiverseTime()
      const delay = computeNeurodiverseDelay(currentResonance, 300, 1500);
      await new Promise(resolve => setTimeout(resolve, delay));

      const response = await submitTicket({
        sessionToken,
        soulprint,
        resonance: currentResonance,
        ticketData: ticketDataRef.current,
      });

      setTicketId(response.id);
      setIsSuccess(true);
      setSubmitError(null);
      retryCountRef.current = 0;

      registerHealEvent('ticket_submit_success', {
        urgency: ticketDataRef.current.urgency ?? 0,
      });
    } catch (err: unknown) {
      const handledError = normalizeError(err);

      if (retryCountRef.current < MAX_RETRIES) {
        const baseDelay =
          RETRY_DELAYS[Math.min(retryCountRef.current, RETRY_DELAYS.length - 1)];

        const retryDelay = baseDelay * (1 + (1 - currentResonance));

        retryCountRef.current += 1;

        window.setTimeout(() => {
          void executeSubmission();
        }, Number(retryDelay));
      } else {
        setSubmitError(handledError.userMessage);
        setIsSuccess(false);
        retryCountRef.current = 0;

        registerHealEvent('ticket_submit_failure', {
          errorCode: handledError.code,
          category: ticketDataRef.current?.category ?? 'unknown',
        });

        import('@/services/DogsBod-i')
          .then(mod => {
            const anyMod = mod as any;
            if (typeof anyMod.queuePersistentTask === 'function') {
              anyMod.queuePersistentTask({
                type: 'ticket_submission',
                payload: ticketDataRef.current,
                meta: { soulprint },
              });
            }
          })
          .catch(err => {
            console.warn('[DogsBod-i] persistent task handler failed:', err);
          });
      }
    } finally {
      setIsSubmitting(false);
    }
  }, [sessionToken, soulprint, currentResonance, registerHealEvent]);

  const submitNewTicket = useCallback(
    (data: NewTicketData): void => {
      if (!sessionToken || !soulprint) {
        setSubmitError('Session verification failed');
        registerHealEvent('session_integrity_failure');
        return;
      }

      setIsSuccess(false);
      setSubmitError(null);
      setTicketId(null);
      ticketDataRef.current = data;

      if (currentResonance < 0.2) {
        setSubmitError('Please take a moment before submitting');
        registerHealEvent('high_stress_block');
        return;
      }

      void executeSubmission();
    },
    [sessionToken, soulprint, currentResonance, executeSubmission, registerHealEvent],
  );

  const resetSubmission = useCallback((): void => {
    setIsSubmitting(false);
    setSubmitError(null);
    setIsSuccess(false);
    setTicketId(null);
    retryCountRef.current = 0;
    ticketDataRef.current = null;
  }, []);

  return {
    isSubmitting,
    submitError,
    isSuccess,
    ticketId,
    submitNewTicket,
    resetSubmission,
    resonanceState: currentResonance,
  };
};
