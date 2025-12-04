// hooks/useSessionResonance.ts
'use client';

import { useEffect, useState } from 'react';
import type { EmotionalState } from '@/utils/time';
import {
  getSessionResonance as getSessionResonanceFromCache,
  type SessionResonance,
} from '@/lib/resonance/resonanceCache';

/**
 * Default "no data yet" resonance.
 */
const createDefaultResonance = (emotionalState: EmotionalState = 'calm'): SessionResonance => ({
  emotionalState,
  level: 0,
  lastUpdated: Date.now(),
  source: 'unknown',
});

/**
 * Client-side hook that mirrors the server-side resonance snapshot.
 *
 * - Safe to use in any client component.
 * - Does **not** recurse.
 * - Never throws; always returns some SessionResonance object.
 */
export function useSessionResonance(
  initialEmotionalState: EmotionalState = 'calm',
): SessionResonance {
  const [resonance, setResonance] = useState<SessionResonance>(
    () => getSessionResonanceFromCache() ?? createDefaultResonance(initialEmotionalState),
  );

  useEffect(() => {
    let mounted = true;

    // In future we could subscribe to an event bus here.
    // For now, we just synchronise once on mount.
    try {
      const snapshot = getSessionResonanceFromCache();
      if (mounted && snapshot) {
        setResonance(snapshot);
      }
    } catch {
      // Swallow – we never want UI to crash because resonance cache misbehaved.
    }

    return () => {
      mounted = false;
    };
  }, []);

  return resonance;
}

export default useSessionResonance;
