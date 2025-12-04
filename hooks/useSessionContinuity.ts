// hooks/useSessionContinuity.ts
'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import useSoulprintContext from '@/context/SoulprintContext';
import { useEmotionalResonanceContext } from '@/context/EmotionalResonanceContext';
import {
  persistSession,
  restoreSession,
  clearSession,
  type SessionState,
} from '@/lib/soulprint';
import useCaptainFailSafe from '@/agents/CaptainFailSafe';
import { useDogsBodContext } from '@/context/DogsBodContext';

// Replacement for missing neurodiverseTime()
// Higher stress → longer delay
function computeNeurodiverseDelay(
  resonance: number,
  minDelay: number,
  maxDelay: number
): number {
  const r = Math.min(Math.max(resonance ?? 0.5, 0), 1);
  const inverted = 1 - r;
  return Math.round(minDelay + (maxDelay - minDelay) * inverted);
}

// Local error normaliser
function normalizeError(err: unknown): { userMessage: string; code?: string } {
  let userMessage = 'Something went wrong while managing your session.';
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

const BASE_AUTO_SAVE_INTERVAL = 30000;
const MAX_AUTO_SAVE_INTERVAL = 120000;
const RESONANCE_RECOVERY_THRESHOLD = 0.65;
const MAX_RETRIES = 3;
const RETRY_DELAYS = [1000, 3000, 5000];

export const useSessionContinuity = <T extends Record<string, any>>(
  sessionKey: string,
  initialData: T
) => {
  const { soulprint } = useSoulprintContext() as any;

  const resonanceContext = useEmotionalResonanceContext() as any;
  const currentResonance: number =
    typeof resonanceContext?.currentResonance === 'number'
      ? resonanceContext.currentResonance
      : 0.5;

  const registerHealEvent: (event: string, payload?: any) => void =
    typeof resonanceContext?.registerHealEvent === 'function'
      ? resonanceContext.registerHealEvent
      : () => {};

  const { registerRecoveryPoint } = (useCaptainFailSafe as any)({
    key: sessionKey,
  }) as any;

  const dogsBod = useDogsBodContext() as any;
  const queueTask: ((task: {
    type: string;
    payload: any;
    meta?: any;
  }) => void) | undefined =
    typeof dogsBod?.queueTask === 'function' ? dogsBod.queueTask : undefined;

  const [sessionData, setSessionData] = useState<T>(initialData);
  const [isRestoring, setIsRestoring] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [sessionError, setSessionError] = useState<string | null>(null);
  const [isPaused, setIsPaused] = useState(false);

  const retryCountRef = useRef(0);
  const sessionDataRef = useRef<T>(sessionData);
  const autoSaveTimerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    sessionDataRef.current = sessionData;
  }, [sessionData]);

  const saveSession = useCallback(
    async (force = false): Promise<void> => {
      if (!soulprint || isSaving || isPaused) return;
      if (!force && currentResonance < 0.2) return;

      try {
        setIsSaving(true);
        setSessionError(null);

        const delay = computeNeurodiverseDelay(currentResonance, 100, 800);
        await new Promise(resolve => setTimeout(resolve, delay));

        const sessionState: SessionState<T> = {
          soulprint,
          key: sessionKey,
          data: sessionDataRef.current,
          timestamp: Date.now(),
          resonance: currentResonance,
        };

        await persistSession(sessionState);

        if (typeof registerRecoveryPoint === 'function') {
          registerRecoveryPoint(sessionKey, sessionDataRef.current);
        }

        setLastSaved(new Date());
        retryCountRef.current = 0;

        registerHealEvent('session_saved', {
          key: sessionKey,
          resonance: currentResonance,
        });
      } catch (err: unknown) {
        const handledError = normalizeError(err);

        if (retryCountRef.current < MAX_RETRIES) {
          const baseDelay =
            RETRY_DELAYS[
              Math.min(retryCountRef.current, RETRY_DELAYS.length - 1)
            ];

          const retryDelay =
            Number(baseDelay) * (1 + (1 - currentResonance));

          retryCountRef.current += 1;

          setTimeout(() => {
            void saveSession(force);
          }, retryDelay);
        } else {
          setSessionError(handledError.userMessage);
          retryCountRef.current = 0;

          registerHealEvent('session_save_failure', {
            key: sessionKey,
            errorCode: handledError.code,
            resonance: currentResonance,
          });

          if (queueTask) {
            try {
              queueTask({
                type: 'session_persistence',
                payload: {
                  key: sessionKey,
                  data: sessionDataRef.current,
                },
                meta: { soulprint },
              });
            } catch (fallbackErr) {
              console.warn(
                '[DogsBod-i] queueTask failed for session_persistence',
                fallbackErr
              );
            }
          }
        }
      } finally {
        setIsSaving(false);
      }
    },
    [
      soulprint,
      sessionKey,
      currentResonance,
      isPaused,
      isSaving,
      registerHealEvent,
      registerRecoveryPoint,
      queueTask,
    ]
  );

  const setupAutoSave = useCallback(() => {
    if (autoSaveTimerRef.current) {
      clearTimeout(autoSaveTimerRef.current);
    }
    if (isPaused) return;

    const interval = computeNeurodiverseDelay(
      currentResonance,
      BASE_AUTO_SAVE_INTERVAL,
      MAX_AUTO_SAVE_INTERVAL
    );

    autoSaveTimerRef.current = setTimeout(() => {
      void saveSession();
      setupAutoSave();
    }, interval);
  }, [currentResonance, isPaused, saveSession]);

  useEffect(() => {
    if (!soulprint) {
      setIsRestoring(false);
      return;
    }

    const restoreSessionState = async () => {
      try {
        setIsRestoring(true);

        const saved = await restoreSession<T>(soulprint, sessionKey);

        if (saved) {
          setSessionData(saved.data);
          sessionDataRef.current = saved.data;
          setLastSaved(new Date(saved.timestamp));

          registerHealEvent('session_restored', {
            key: sessionKey,
            age: Date.now() - saved.timestamp,
          });
        }
      } catch (err: unknown) {
        const handledError = normalizeError(err);
        setSessionError(handledError.userMessage);

        registerHealEvent('session_restore_failure', {
          key: sessionKey,
          errorCode: handledError.code,
        });
      } finally {
        setIsRestoring(false);
      }
    };

    void restoreSessionState();
    setupAutoSave();

    return () => {
      if (autoSaveTimerRef.current) {
        clearTimeout(autoSaveTimerRef.current);
      }
    };
  }, [soulprint, sessionKey, registerHealEvent, setupAutoSave]);

  const updateSessionData = useCallback(
    (updater: (prev: T) => T) => {
      setSessionData(prev => {
        const newData = updater(prev);
        sessionDataRef.current = newData;

        if (currentResonance > RESONANCE_RECOVERY_THRESHOLD) {
          void saveSession();
        }

        return newData;
      });
    },
    [currentResonance, saveSession]
  );

  const pauseContinuity = useCallback(() => {
    setIsPaused(true);
    if (autoSaveTimerRef.current) {
      clearTimeout(autoSaveTimerRef.current);
    }

    registerHealEvent('session_paused', { key: sessionKey });
  }, [sessionKey, registerHealEvent]);

  const resumeContinuity = useCallback(() => {
    setIsPaused(false);
    setupAutoSave();

    registerHealEvent('session_resumed', { key: sessionKey });
  }, [sessionKey, setupAutoSave, registerHealEvent]);

  const clearSessionData = useCallback(async () => {
    try {
      if (!soulprint) return;

      await clearSession(soulprint, sessionKey);
      setSessionData(initialData);
      setLastSaved(null);
      sessionDataRef.current = initialData;

      registerHealEvent('session_cleared', { key: sessionKey });
    } catch (err: unknown) {
      const handledError = normalizeError(err);

      setSessionError(handledError.userMessage);

      registerHealEvent('session_clear_failure', {
        key: sessionKey,
        errorCode: handledError.code,
      });
    }
  }, [soulprint, sessionKey, initialData, registerHealEvent]);

  useEffect(() => {
    if (sessionError && currentResonance > RESONANCE_RECOVERY_THRESHOLD) {
      void saveSession(true);
    }
  }, [sessionError, currentResonance, saveSession]);

  useEffect(() => {
    if (!isPaused) setupAutoSave();
  }, [currentResonance, isPaused, setupAutoSave]);

  return {
    sessionData,
    updateSessionData,
    isRestoring,
    isSaving,
    lastSaved,
    sessionError,
    isPaused,
    saveSession: () => saveSession(true),
    pauseContinuity,
    resumeContinuity,
    clearSessionData,
    resonanceState: currentResonance,
  };
};
