// hooks/emotional/useInteractionTracker.ts
'use client';

import { useState, useEffect, useCallback } from 'react';

/**
 * Local interaction metrics type – we keep it aligned with what
 * emotionalStateDetector expects for the `interaction` field:
 *  - responseTime
 *  - errorRate
 *  - retryCount
 *  - clickDensity
 */
export interface InteractionMetrics {
  responseTime: number;
  errorRate: number;
  retryCount: number;
  clickDensity: number;
}

/**
 * Tracks basic user interaction stats over rolling 60s windows.
 * Used as an "interactionPattern" signal for the emotional state detector.
 */
export const useInteractionTracker = () => {
  const [metrics, setMetrics] = useState<InteractionMetrics>({
    responseTime: 0,
    errorRate: 0,
    retryCount: 0,
    clickDensity: 0,
  });

  const [interactionCount, setInteractionCount] = useState<number>(0);
  const [errorCount, setErrorCount] = useState<number>(0);
  const [retryCount, setRetryCount] = useState<number>(0);
  const [lastInteractionTime, setLastInteractionTime] = useState<number | null>(
    null,
  );

  /**
   * Record a single interaction:
   *  - 'click'    → increments interactionCount
   *  - 'error'    → increments interactionCount + errorCount
   *  - 'success'  → updates average responseTime when we have a previous event
   */
  const recordInteraction = useCallback(
    (type: 'click' | 'error' | 'success') => {
      const now = Date.now();

      setInteractionCount((prev: number) => prev + 1);

      if (type === 'error') {
        setErrorCount((prev: number) => prev + 1);
      }

      // Only compute response time when we've seen at least one interaction before
      if (type === 'success' && lastInteractionTime !== null) {
        const responseTime = now - lastInteractionTime;

        setMetrics((prev: InteractionMetrics) => ({
          ...prev,
          responseTime:
            prev.responseTime === 0
              ? responseTime
              : (prev.responseTime + responseTime) / 2,
        }));
      }

      setLastInteractionTime(now);
    },
    [lastInteractionTime],
  );

  /**
   * Record a retry – this feeds into the rolling retryCount metric.
   */
  const recordRetry = useCallback(() => {
    setRetryCount((prev: number) => prev + 1);
  }, []);

  /**
   * Every 60s, roll up the counters into the metrics object and reset the counters.
   *  - clickDensity = interactions per minute
   *  - errorRate    = errors / interactions (for that window)
   */
  useEffect(() => {
    const interval = setInterval(() => {
      setMetrics((prev: InteractionMetrics) => {
        const density = interactionCount / 60; // actions per minute
        const errorRate =
          interactionCount > 0 ? errorCount / interactionCount : 0;

        return {
          ...prev,
          errorRate,
          retryCount,
          clickDensity: density,
        };
      });

      // Reset counters for the next window
      setInteractionCount(0);
      setErrorCount(0);
      setRetryCount(0);
    }, 60_000);

    return () => clearInterval(interval);
  }, [interactionCount, errorCount, retryCount]);

  // We spread metrics so callers can use responseTime/errorRate/etc directly,
  // but also expose the record* functions.
  return {
    ...metrics,
    recordInteraction,
    recordRetry,
  };
};

export default useInteractionTracker;
