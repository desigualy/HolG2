// utils/time.ts

/**
 * Neurodiverse Time Perception Utilities
 * Hardened with emotional resonance and cognitive load adaptation.
 */

// Local structural types to avoid tight coupling to '@/types/soulprint'
export type EmotionalState =
  | 'SERENE'
  | 'CURIOUS'
  | 'FATIGUED'
  | 'ANXIOUS'
  | 'OVERWHELMED'
  | 'TRUSTING'
  | (string & {});

export type EmotionalVector = [number, number, number];

import type { CognitiveLoadLevel } from '@/types/user';

// Local structural cache type so we don't depend on utils/cache exports
export interface ResonanceCache {
  set: (key: string, value: unknown, ttl: number, emotionalVector: EmotionalVector) => void;
}

// Neurodiverse time perception profiles
export type TimePerceptionProfile = {
  paceModifier: number; // 0.5 (slow) - 2.0 (fast)
  futureFocus: number; // 0.0 (present) - 1.0 (future)
  pastFocus: number; // 0.0 (present) - 1.0 (past)
};

function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return value;
  if (value < min) return min;
  if (value > max) return max;
  return value;
}

function normaliseLoad(load: CognitiveLoadLevel): number {
  switch (load) {
    case 'LOW':
      return 0.2;
    case 'MEDIUM':
      return 0.5;
    case 'HIGH':
      return 0.8;
    default:
      return 0.5;
  }
}

/**
 * Derive a time perception profile from emotional state and cognitive load.
 */
export function getTimePerceptionProfile(
  state: EmotionalState,
  load: CognitiveLoadLevel
): TimePerceptionProfile {
  const baseLoad = normaliseLoad(load);
  const upper = state.toUpperCase();

  let paceModifier = 1;
  let futureFocus = 0.4;
  let pastFocus = 0.3;

  if (upper === 'FATIGUED') {
    paceModifier = 0.75;
    futureFocus = 0.25;
    pastFocus = 0.5;
  } else if (upper === 'ANXIOUS' || upper === 'OVERWHELMED') {
    paceModifier = 1.3;
    futureFocus = 0.6;
    pastFocus = 0.2;
  } else if (upper === 'CURIOUS' || upper === 'TRUSTING') {
    paceModifier = 1.1;
    futureFocus = 0.55;
    pastFocus = 0.25;
  }

  paceModifier *= 1 + (baseLoad - 0.5) * 0.4;
  paceModifier = clamp(paceModifier, 0.5, 2);

  return {
    paceModifier,
    futureFocus: clamp(futureFocus, 0, 1),
    pastFocus: clamp(pastFocus, 0, 1),
  };
}

/**
 * Adjust a duration (ms) to how it will *feel* for a user in a given state.
 */
export function getPerceivedDuration(
  actualDurationMs: number,
  profile: TimePerceptionProfile
): number {
  return Math.round(actualDurationMs * profile.paceModifier);
}

/**
 * Compute a TTL that is forgiving for stressed/overwhelmed users and
 * slightly stricter for calm/engaged users.
 */
export function getAdaptiveTtlSeconds(
  baseTtlSeconds: number,
  state: EmotionalState,
  load: CognitiveLoadLevel
): number {
  const profile = getTimePerceptionProfile(state, load);

  // If overwhelmed, extend TTL up to 50%; if calm, keep it close to base.
  let factor = 1;
  if (profile.paceModifier > 1.2) {
    factor = 1.5;
  } else if (profile.paceModifier < 0.8) {
    factor = 0.9;
  }

  const ttl = baseTtlSeconds * factor;
  return Math.round(ttl);
}

/**
 * Helper to store a value in a resonance-aware cache, using
 * an emotional vector to encode the "feeling" of the TTL.
 */
export function cacheWithEmotionalVector(
  cache: ResonanceCache | null,
  key: string,
  value: unknown,
  ttlSeconds: number,
  emotionalVector: EmotionalVector
): void {
  if (!cache) return;
  const ttlMs = ttlSeconds * 1000;
  cache.set(key, value, ttlMs, emotionalVector);
}
