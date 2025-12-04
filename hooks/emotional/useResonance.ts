// hooks/emotional/useResonance.ts

import { useMemo } from 'react';
import {
  useEmotionalResonance,
  EmotionalResonanceLevel,
  EmotionalResonanceContextValue,
} from '@/components/Context/EmotionalResonanceContext';

export interface ResonanceMetrics {
  /** Raw score derived from the current emotional level (0 = calm, ~3 = overloaded). */
  score: number;
  /** Normalised 0–1 resonance level for visuals (used by Oracle spheres, etc.). */
  resonanceLevel: number;
  /** Convenience alias for the current emotional state string. */
  emotionalState: EmotionalResonanceLevel;
  /** Suggested tone Oracle (and others) should use when speaking. */
  oracleTone: 'soft' | 'warm' | 'clear' | 'gentle' | 'grounding';
  /** True when user is basically settled. */
  isCalm: boolean;
  /** True when user is near / in overload territory. */
  isOverloaded: boolean;
  /** Same as emotionalState, kept for backwards compatibility. */
  level: EmotionalResonanceLevel;
}

/**
 * useResonance
 *
 * High-level hook that wraps EmotionalResonanceContext and exposes:
 * - numeric scores for logic
 * - normalised 0–1 level for visuals
 * - oracleTone + emotionalState for UI text
 *
 * Optional `baseline` lets you provide a fallback level when context is still
 * settling, e.g. `useResonance('calm')`.
 */
export const useResonance = (
  baseline?: EmotionalResonanceLevel
): EmotionalResonanceContextValue & ResonanceMetrics => {
  const ctx = useEmotionalResonance();

  const metrics = useMemo<ResonanceMetrics>(() => {
    const effectiveLevel: EmotionalResonanceLevel =
      ctx.current.state ?? baseline ?? 'calm';

    const levelWeights: Record<EmotionalResonanceLevel, number> = {
      calm: 0,
      engaged: 1,
      focused: 1.5,
      tired: 2,
      overwhelmed: 3,
    };

    const score = levelWeights[effectiveLevel] ?? 0;
    const maxScore = 3; // highest defined above
    const resonanceLevel = Math.max(
      0,
      Math.min(1, score / maxScore || 0)
    );

    const oracleTone: ResonanceMetrics['oracleTone'] = (() => {
      switch (effectiveLevel) {
        case 'calm':
          return 'soft';
        case 'engaged':
          return 'warm';
        case 'focused':
          return 'clear';
        case 'tired':
          return 'gentle';
        case 'overwhelmed':
          return 'grounding';
        default:
          return 'soft';
      }
    })();

    return {
      score,
      resonanceLevel,
      emotionalState: effectiveLevel,
      oracleTone,
      isCalm: score <= 0.5,
      isOverloaded: score >= 2.5,
      level: effectiveLevel,
    };
  }, [ctx.current.state, baseline]);

  return { ...ctx, ...metrics };
};

export default useResonance;
