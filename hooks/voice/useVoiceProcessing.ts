// hooks/voice/useVoiceProcessing.ts
'use client';

import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import { useSession } from '@/context/SessionContext';
import { useEmotionalResonanceContext } from '@/context/EmotionalResonanceContext';
import { processVoiceInput } from '@/services/voiceFirstService';
import type { VoiceIntent } from '@/types/voice'; // Adjust path if needed

export type VoiceProcessingResult = {
  intentType?: string;
  transcript?: string;
  data?: any;
  error?: string | null;
};

type NormalizedError = {
  userMessage: string;
  code: string;
};

const MIN_RESONANCE_FOR_START = 0.3;
const MIN_RESONANCE_FOR_PROCESSING = 0.25;

const MAX_VOICE_DURATION = 30_000;

const RETRY_DELAYS = [1_000, 2_000, 4_000];

const MAX_RETRIES = 3;

function normalizeError(err: unknown): NormalizedError {
  let userMessage =
    'Something went wrong while processing your voice.';
  let code = 'UNKNOWN';

  if (err && typeof err === 'object') {
    const anyErr = err as any;
    if (typeof anyErr.userMessage === 'string') {
      userMessage = anyErr.userMessage;
    } else if (typeof anyErr.message === 'string') {
      userMessage = anyErr.message;
    }

    if (typeof anyErr.code === 'string') {
      code = anyErr.code;
    }
  }

  return { userMessage, code };
}

export const useVoiceProcessing = (p0: { domain: string; onIntent: (intent: VoiceIntent) => void; }) => {
  const { session } = useSession();
  const { resonanceLevel } = useEmotionalResonanceContext();

  const [result, setResult] = useState<VoiceProcessingResult | null>(
    null,
  );
  const [isProcessing, setIsProcessing] =
    useState<boolean>(false);
  const [lastError, setLastError] = useState<string | null>(null);

  const lastInputRef = useRef<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const canStart = resonanceLevel >= MIN_RESONANCE_FOR_START;
  const canContinue = resonanceLevel >= MIN_RESONANCE_FOR_PROCESSING;

  const clearAbortController = () => {
    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
    }
  };

  const processVoice = useCallback(
    async (input: string): Promise<VoiceProcessingResult> => {
      const trimmed = input.trim();
      if (!trimmed) {
        const emptyResult: VoiceProcessingResult = {
          error: 'No speech detected.',
        };
        setResult(emptyResult);
        setLastError(emptyResult.error ?? null);
        return emptyResult;
      }

      if (!canStart) {
        const msg =
          'You sound under strain. Let’s pause voice actions for a moment.';
        const r: VoiceProcessingResult = { error: msg };
        setResult(r);
        setLastError(msg);
        return r;
      }

      lastInputRef.current = trimmed;
      setIsProcessing(true);
      setLastError(null);

      clearAbortController();
      const controller = new AbortController();
      abortRef.current = controller;

      const startedAt = Date.now();

      const attempt = async (
        attemptIndex: number,
      ): Promise<VoiceProcessingResult> => {
        if (!canContinue) {
          const msg =
            'We paused voice handling because your emotional load increased.';
          const r: VoiceProcessingResult = { error: msg };
          return r;
        }

        if (Date.now() - startedAt > MAX_VOICE_DURATION) {
          const msg =
            'This voice request is taking too long. Try again when things feel calmer.';
          const r: VoiceProcessingResult = { error: msg };
          return r;
        }

        try {
          const payload = {
            text: trimmed,
            sessionId: session?.sessionId ?? null,
            userId: session?.user?.id ?? null,
            resonanceLevel,
          };

          const response: any = await processVoiceInput(
            payload,
            controller.signal,
          );

          const r: VoiceProcessingResult = {
            intentType: response?.intentType,
            transcript: response?.transcript ?? trimmed,
            data: response ?? null,
            error: null,
          };

          return r;
        } catch (err) {
          const { userMessage } = normalizeError(err);

          if (attemptIndex >= MAX_RETRIES - 1) {
            const r: VoiceProcessingResult = {
              transcript: trimmed,
              error: userMessage,
            };
            return r;
          }

          const delay = RETRY_DELAYS[attemptIndex] ?? 1_000;

          await new Promise((resolve) =>
            setTimeout(resolve, delay),
          );

          return attempt(attemptIndex + 1);
        }
      };

      try {
        const finalResult = await attempt(0);
        setResult(finalResult);
        setLastError(finalResult.error ?? null);
        return finalResult;
      } finally {
        setIsProcessing(false);
        clearAbortController();
      }
    },
    [canStart, canContinue, resonanceLevel, session],
  );

  useEffect(() => {
    return () => {
      clearAbortController();
    };
  }, []);

  return {
    result,
    isProcessing,
    lastError,
    processVoice,
    canStart,
    canContinue,
  };
};

export default useVoiceProcessing;
