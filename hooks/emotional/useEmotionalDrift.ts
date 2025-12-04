// hooks/emotional/useEmotionalDrift.ts
//
// Detects short-term drift in the emotional resonance signal.
// Rather than simulating anything, this simply compares the
// current resonance value against the previous render and
// exposes a direction + magnitude.
//
// This is useful for:
//  - soft animations when the system becomes more/less aligned
//  - gently warning UIs when the user is trending towards overload

'use client';

import { useEffect, useMemo, useRef } from 'react';
import {
  useEmotionalResonanceContext,
} from '@/context/EmotionalResonanceContext';
import type {
  EmotionalShift,
  EmotionalSignal,
} from '@/lib/emotional/emotionalEngine';

export type DriftDirection = 'up' | 'down' | 'steady';

export interface EmotionalDriftInfo {
  /** Signed delta between current and previous resonance */
  delta: number;
  /** Absolute magnitude of the delta */
  magnitude: number;
  /** Coarse direction bucket */
  direction: DriftDirection;
  /** Last engine-level shift, if any */
  lastShift: EmotionalShift | null;
  /** Recent raw signals from the engine */
  recentSignals: EmotionalSignal[];
  /** Current resonance value (0..1) */
  current: number;
  /** Previous resonance value (0..1) */
  previous: number;
}

const clamp01 = (value: number): number =>
  Math.min(1, Math.max(0, value));

const DRIFT_EPSILON = 0.02; // ignore tiny jitter

const classifyDirection = (delta: number): DriftDirection => {
  if (delta > DRIFT_EPSILON) return 'up';
  if (delta < -DRIFT_EPSILON) return 'down';
  return 'steady';
};

export const useEmotionalDrift = (): EmotionalDriftInfo => {
  const {
    resonanceLevel,
    lastShift,
    recentSignals,
  } = useEmotionalResonanceContext();

  const current = clamp01(resonanceLevel ?? 0);
  const previousRef = useRef<number>(current);

  const previous = previousRef.current;

  useEffect(() => {
    previousRef.current = current;
  }, [current]);

  return useMemo(() => {
    const delta = current - previous;
    const magnitude = Math.abs(delta);
    const direction = classifyDirection(delta);

    return {
      delta,
      magnitude,
      direction,
      lastShift,
      recentSignals: Array.isArray(recentSignals)
        ? recentSignals.slice()
        : [],
      current,
      previous,
    };
  }, [current, previous, lastShift, recentSignals]);
};

export default useEmotionalDrift;
