// hooks/forum/useTopicFetch.ts
'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useEmotionalResonance } from '@/hooks/emotional/useEmotionalResonance';
import { useCognitiveLoad } from '@/hooks/cognitive/useCognitiveLoad';
import { useSoulprintContinuity } from '@/hooks/soulprint/useSoulprintContinuity';
import { useTrollScan } from '@/hooks/useTrollScan';

// Local minimal forum types – avoid value/type crossover from '@/types/forum'
export type EmotionalState =
  | 'browsing'
  | 'searching'
  | 'reassured'
  | 'engaged'
  | 'reflective'
  | 'discovering'
  | 'refreshing'
  | 'concerned';

export type ForumTopic = {
  id: string;
  title: string;
  preview: string;
  category?: string;
  tags?: string[];
  authorId?: string;
  createdAt?: string | number | Date;
  resonanceScore?: number;
  emotionalContext?: any;
  [key: string]: any;
};

export type TopicFetchParams = {
  category?: string;
  tags?: string[];
  sort?: 'latest' | 'popular' | 'trending' | string;
  limit?: number;
  offset?: number;
  [key: string]: any;
};

const RETRY_DELAYS = [1000, 3000, 8000]; // Calm, patient retry pattern
const MAX_RETRIES = RETRY_DELAYS.length;
const COGNITIVE_THRESHOLD = 70; // Simplify under high cognitive load
const TOPIC_CACHE_TIME = 180000; // 3-minute cache (3 * 60 * 1000)

// Safe, late-bound fetch so we don't depend on a missing named export
async function fetchForumTopicsSafe(
  params: any,
  options?: { signal?: AbortSignal },
): Promise<ForumTopic[]> {
  const mod = await import('@/lib/forum');
  const anyMod = mod as any;

  const fn =
    anyMod.fetchForumTopics ||
    anyMod.getForumTopics ||
    anyMod.listTopics ||
    anyMod.default;

  if (typeof fn !== 'function') {
    throw new Error('Forum topics handler is not available');
  }

  const result = await fn(params, options);
  return (result ?? []) as ForumTopic[];
}

export function useTopicFetch(initialParams: TopicFetchParams = {}) {
  const [topics, setTopics] = useState<ForumTopic[] | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [emotionalState, setEmotionalState] =
    useState<EmotionalState>('browsing');
  const [resonanceLevel, setResonanceLevel] = useState<number>(0.4);
  const [params, setParams] = useState<TopicFetchParams>(initialParams);
  const [hasResults, setHasResults] = useState<boolean>(false);

  const retryCount = useRef(0);
  const abortController = useRef<AbortController | null>(null);

  // Cache topics + timestamp per key
  const topicCache = useRef<
    Map<string, { topics: ForumTopic[]; timestamp: number }>
  >(new Map());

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

  const getCacheKey = useCallback((): string => {
    return JSON.stringify({
      category: params.category,
      tags: params.tags?.slice().sort(),
      sort: params.sort,
      limit: params.limit,
      offset: params.offset,
    });
  }, [params]);

  const getGentleError = useCallback((err: Error): string => {
    const msg = err.message || '';

    if (msg.includes('404')) {
      return "This conversation hasn't bloomed yet. Try different topics.";
    }
    if (msg.includes('timeout')) {
      return "Community wisdom takes time. We're listening...";
    }
    if (msg.includes('50')) {
      return 'Our forum garden is resting. Try again gently.';
    }
    return 'The community pulse is faint. Would you like to try again?';
  }, []);

  const filterTrollTopics = useCallback(
    async (list: ForumTopic[]): Promise<ForumTopic[]> => {
      const safeTopics: ForumTopic[] = [];

      for (const topic of list) {
        const scanResult = await scanContent(
          `${topic.title ?? ''} ${topic.preview ?? ''}`,
        );

        // Only include topics with low troll probability
        if (!scanResult || scanResult.level < 0.6) {
          safeTopics.push(topic);
        } else {
          console.debug(
            '[Troll] Filtered topic:',
            topic.title,
            scanResult,
          );
        }
      }

      return safeTopics;
    },
    [scanContent],
  );

  const simplifyTopic = useCallback((topic: ForumTopic): ForumTopic => {
    const preview = topic.preview ?? '';
    return {
      ...topic,
      preview:
        preview.length > 120
          ? preview.substring(0, 120) + '...'
          : preview,
    };
  }, []);

  const fetchTopics = useCallback(async () => {
    // Clear previous state
    abortController.current?.abort();
    abortController.current = new AbortController();
    setLoading(true);
    setError(null);
    setEmotionalState('searching');
    setResonanceLevel(0.6);
    retryCount.current = 0;

    registerCognitiveEvent({
      type: 'topic-fetch',
      intensity: 15,
      source: 'useTopicFetch',
    });

    try {
      // Check cache first
      const cacheKey = getCacheKey();
      const cachedEntry = topicCache.current.get(cacheKey);

      if (
        cachedEntry &&
        Date.now() - cachedEntry.timestamp < TOPIC_CACHE_TIME
      ) {
        const cachedTopics = cachedEntry.topics;
        setTopics(cachedTopics);
        setEmotionalState('reassured');
        setResonanceLevel(0.5);
        setHasResults(cachedTopics.length > 0);
        return;
      }

      // Fetch new topics with emotional context
      const soulprintContext = getSoulprintContext();
      let result = await fetchForumTopicsSafe(
        {
          ...params,
          emotionalContext: soulprintContext,
        },
        {
          signal: abortController.current.signal,
        },
      );

      // Filter out troll content
      result = await filterTrollTopics(result);

      // Apply emotional resonance to topics
      const resonantTopics: ForumTopic[] = result.map(topic =>
        applyResonance(topic, 'calm'),
      );

      // Simplify output if cognitive load is high
      const finalTopics: ForumTopic[] =
        loadState.percentage > COGNITIVE_THRESHOLD
          ? resonantTopics.map(simplifyTopic)
          : resonantTopics;

      // Update cache
      topicCache.current.set(cacheKey, {
        topics: finalTopics,
        timestamp: Date.now(),
      });

      setTopics(finalTopics);
      setEmotionalState(
        finalTopics.length > 0 ? 'engaged' : 'reflective',
      );
      setResonanceLevel(finalTopics.length > 0 ? 0.7 : 0.4);
      setHasResults(finalTopics.length > 0);
    } catch (e) {
      const err = e as any;

      if (err?.name === 'AbortError') return;

      const errorObj =
        err instanceof Error ? err : new Error(String(err));
      const gentleError = getGentleError(errorObj);

      setError(gentleError);
      setEmotionalState('concerned');
      setResonanceLevel(0.2);
      setTopics(null);
      setHasResults(false);

      // Patient retry logic
      if (retryCount.current < MAX_RETRIES) {
        const delay = RETRY_DELAYS[retryCount.current];
        retryCount.current += 1;

        await new Promise(resolve => setTimeout(resolve, delay));
        return fetchTopics();
      }
    } finally {
      setLoading(false);
    }
  }, [
    getCacheKey,
    applyResonance,
    getGentleError,
    getSoulprintContext,
    loadState.percentage,
    params,
    registerCognitiveEvent,
    filterTrollTopics,
    simplifyTopic,
  ]);

  // Initial fetch and parameter changes
  useEffect(() => {
    void fetchTopics();
    return () => {
      abortController.current?.abort();
    };
  }, [fetchTopics]);

  // Calm parameter updates
  const updateParams = useCallback(
    (newParams: Partial<TopicFetchParams>) => {
      setParams((prev: TopicFetchParams) => {
        const updated: TopicFetchParams = { ...prev, ...newParams };
        const isSignificantChange =
          newParams.category !== prev.category ||
          (newParams.tags &&
            JSON.stringify(newParams.tags) !==
              JSON.stringify(prev.tags)) ||
          newParams.sort !== prev.sort;

        if (isSignificantChange) {
          setEmotionalState('discovering');
          setResonanceLevel(0.65);
        }

        return updated;
      });
    },
    [],
  );

  // Voice-command compatible refresh
  const refreshTopics = useCallback(() => {
    setEmotionalState('refreshing');
    setResonanceLevel(0.55);
    void fetchTopics();
  }, [fetchTopics]);

  // Oracle resonance adjustment
  const boostResonance = useCallback(() => {
    if (topics && emotionalState === 'engaged') {
      const newResonance = Math.min(1, resonanceLevel + 0.15);
      setResonanceLevel(newResonance);

      // Enhance topics during peak resonance
      if (newResonance > 0.85) {
        setTopics((prev: ForumTopic[] | null) =>
          (prev ?? []).map((topic: ForumTopic) => ({
            ...topic,
            resonanceScore: (topic.resonanceScore ?? 0) + 0.1,
          })),
        );
      }
    }
  }, [topics, emotionalState, resonanceLevel]);

  return {
    topics,
    loading,
    error,
    emotionalState,
    resonanceLevel,
    hasResults,
    params,
    updateParams,
    refreshTopics,
    boostResonance,
  };
}
