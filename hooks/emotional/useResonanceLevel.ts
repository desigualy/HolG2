// hooks/emotional/useResonanceLevel.ts
//
// Small helper hook exposing the current resonance level as a
// simple numeric value plus a coarse category. This is layered
// on top of EmotionalResonanceContext and does not maintain its
// own state beyond a derived label.
//
// Usage:
//   const { value, category } = useResonanceLevel();
//
// Value is always clamped between 0 and 1.

'use client';

import { useMemo } from 'react';
import {
  useEmotionalResonanceContext,
} from '@/context/EmotionalResonanceContext';
import type {
  EmotionalState,
  EmotionalShift,
} from '@/lib/emotional/emotionalEngine';

export type ResonanceCategory = 'low' | 'medium' | 'high';

export interface ResonanceLevelInfo {
  /** Raw resonance value, 0..1 */
  value: number;
  /** Coarse bucket for UI hints */
  category: ResonanceCategory;
  /** Full underlying emotional state */
  state: EmotionalState;
  /** Optional oracle tone string */
  oracleTone: string;
  /** Last shift record from the engine, if any */
  lastShift: EmotionalShift | null;
}

const clamp01 = (value: number): number =>
  Math.min(1, Math.max(0, value));

const classify = (value: number): ResonanceCategory => {
  if (value < 0.33) return 'low';
  if (value < 0.66) return 'medium';
  return 'high';
};

export const useResonanceLevel = (): ResonanceLevelInfo => {
  const {
    emotionalState,
    resonanceLevel,
    oracleTone,
    lastShift,
  } = useEmotionalResonanceContext();

  return useMemo(() => {
    const value = clamp01(resonanceLevel ?? 0);
    return {
      value,
      category: classify(value),
      state: emotionalState,
      oracleTone: oracleTone ?? 'neutral',
      lastShift,
    };
  }, [emotionalState, resonanceLevel, oracleTone, lastShift]);
};

export default useResonanceLevel;
