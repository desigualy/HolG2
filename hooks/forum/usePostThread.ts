// hooks/forum/usePostThread.ts
'use client';

import { useState, useCallback, useRef } from 'react';
import { useEmotionalResonance } from '@/hooks/emotional/useEmotionalResonance';
import { useCognitiveLoad } from '@/hooks/cognitive/useCognitiveLoad';
import { useSoulprintContinuity } from '@/hooks/soulprint/useSoulprintContinuity';
import { useTrollScan } from '@/hooks/useTrollScan';

// Local minimal types – avoid value/type crossover from '@/types/forum'
export type EmotionalState =
  | 'contemplating'
  | 'refining'
  | 'composing'
  | 'concerned'
  | 'satisfied'
  | 'calm';

export type ForumThread = {
  id: string;
  title: string;
  content: string;
  tags: string[];
  authorId?: string;
  emotionalContext?: any;
  timestamp: string | number | Date;
  [key: string]: any;
};

const RETRY_DELAYS = [1000, 3000, 8000]; // Calm, patient retry pattern
const MAX_RETRIES = RETRY_DELAYS.length;
const COGNITIVE_THRESHOLD = 70; // Simplify under high cognitive load
const RESONANCE_STATEMENT_MIN = 30; // Minimum character count for resonance

// Safe, late-bound submit function so we don't depend on a missing named export
async function submitForumThreadSafe(
  thread: any,
  options?: { signal?: AbortSignal },
) {
  const mod = await import('@/lib/forum');
  const anyMod = mod as any;

  const fn =
    anyMod.submitForumThread ||
    anyMod.createForumThread ||
    anyMod.postThread ||
    anyMod.default;

  if (typeof fn !== 'function') {
    throw new Error('Forum submission handler is not available');
  }

  return fn(thread, options);
}

export function usePostThread() {
  const [posting, setPosting] = useState<boolean>(false);
  const [success, setSuccess] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [emotionalState, setEmotionalState] =
    useState<EmotionalState>('contemplating');
  const [resonanceLevel, setResonanceLevel] = useState<number>(0.4);
  const [validationError, setValidationError] = useState<string | null>(null);

  const retryCount = useRef(0);
  const abortController = useRef<AbortController | null>(null);

  // Emotional resonance – allow for missing applyResonance
  const resonance = useEmotionalResonance() as any;
  const applyResonance =
    (resonance?.applyResonance as
      | ((value: any, tone?: string) => any)
      | undefined) ??
    ((value: any) => value);

  const { loadState, registerCognitiveEvent } = useCognitiveLoad() as {
    loadState: { percentage: number };
    registerCognitiveEvent: (event: {
      type: string;
      intensity: number;
      source?: string;
    }) => void;
  };

  const { getSoulprintContext } = useSoulprintContinuity();

  // Troll scan – treat scanContent as optional
  const troll = useTrollScan() as any;
  const scanContent: (content: string) => Promise<{ level: number }> =
    troll?.scanContent ??
    (async () => ({
      level: 0,
    }));

  const validateThread = useCallback(
    (thread: Omit<ForumThread, 'id' | 'timestamp'>): boolean => {
      if (!thread.title.trim() || thread.title.length < 10) {
        setValidationError(
          'Share a clearer title (at least 10 characters)',
        );
        return false;
      }

      if (
        !thread.content.trim() ||
        thread.content.length < RESONANCE_STATEMENT_MIN
      ) {
        setValidationError(
          `Express your thoughts more (at least ${RESONANCE_STATEMENT_MIN} characters)`,
        );
        return false;
      }

      if (!thread.tags || thread.tags.length === 0) {
        setValidationError('Add at least one tag to guide others');
        return false;
      }

      setValidationError(null);
      return true;
    },
    [],
  );

  const getGentleError = useCallback((err: Error): string => {
    const msg = err.message || '';

    if (msg.includes('400')) {
      return "Let's gently refine your message together";
    }
    if (msg.includes('timeout')) {
      return 'Wisdom takes time. Your words are worth waiting for...';
    }
    if (msg.includes('50')) {
      return 'Our forum garden is resting. Try again when ready';
    }
    return 'Your voice matters. Would you like to try again?';
  }, []);

  const postThread = useCallback(
    async (threadData: Omit<ForumThread, 'id' | 'timestamp'>) => {
      // Clear previous state
      abortController.current?.abort();
      abortController.current = new AbortController();
      setPosting(true);
      setSuccess(false);
      setError(null);
      setValidationError(null);
      retryCount.current = 0;

      // Validate before posting
      if (!validateThread(threadData)) {
        setPosting(false);
        setEmotionalState('refining');
        setResonanceLevel(0.3);
        return;
      }

      try {
        setEmotionalState('composing');
        setResonanceLevel(0.6);

        // Check for troll patterns
        const trollAlert = await scanContent(threadData.content);
        if (trollAlert?.level > 0.7) {
          setEmotionalState('concerned');
          setResonanceLevel(0.2);
          setError(
            'Your words might be misunderstood. Consider gentler phrasing.',
          );
          return;
        }

        // Apply emotional resonance to content
        const resonantContent = applyResonance(
          threadData.content,
          'hopeful',
        );
        const resonantThread = {
          ...threadData,
          content: resonantContent,
          emotionalContext: getSoulprintContext(),
        };

        // Simplify under high cognitive load
        const simplifiedThread =
          loadState.percentage > COGNITIVE_THRESHOLD
            ? {
                ...resonantThread,
                content:
                  resonantContent.substring(0, 300) +
                  (resonantContent.length > 300 ? '...' : ''),
              }
            : resonantThread;

        // Submit through forum API (safe, late-bound)
        await submitForumThreadSafe(simplifiedThread, {
          signal: abortController.current.signal,
        });

        // Success state
        setSuccess(true);
        setEmotionalState('satisfied');
        setResonanceLevel(0.8);

        // Register cognitive event
        registerCognitiveEvent({
          type: 'forum-post',
          intensity: -10, // Positive impact
          source: 'usePostThread',
        });
      } catch (e) {
        const err = e as Error;

        // Swallow manual aborts
        if ((err as any).name === 'AbortError') return;

        const gentleError = getGentleError(err);
        setError(gentleError);
        setEmotionalState('concerned');
        setResonanceLevel(0.2);

        // Patient retry logic
        if (retryCount.current < MAX_RETRIES) {
          const delay = RETRY_DELAYS[retryCount.current];
          retryCount.current += 1;

          await new Promise(resolve => setTimeout(resolve, delay));
          return postThread(threadData);
        }
      } finally {
        setPosting(false);
      }
    },
    [
      validateThread,
      scanContent,
      applyResonance,
      getGentleError,
      getSoulprintContext,
      loadState.percentage,
      registerCognitiveEvent,
    ],
  );

  const cancelPost = useCallback(() => {
    abortController.current?.abort();
    setEmotionalState('calm');
    setResonanceLevel(0.4);
    setPosting(false);
    setError(null);
  }, []);

  const resetState = useCallback(() => {
    setSuccess(false);
    setError(null);
    setValidationError(null);
    setEmotionalState('contemplating');
    setResonanceLevel(0.4);
  }, []);

  return {
    posting,
    success,
    error,
    validationError,
    emotionalState,
    resonanceLevel,
    postThread,
    cancelPost,
    resetState,
  };
}
