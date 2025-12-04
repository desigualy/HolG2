// lib/emotional/emotionalStateService.ts

/**
 * Emotional state detection & smoothing.
 *
 * This module provides a stable, production-safe way to:
 *  - map raw signals into a discrete EmotionalState
 *  - derive a ResonanceLevel
 *  - smooth jittery readings over time
 *
 * It is deliberately deterministic and side-effect free.
 */

export type ResonanceLevel = 'calm' | 'engaged' | 'stressed' | 'overwhelmed';

export type EmotionalState =
  | 'SERENE'
  | 'CURIOUS'
  | 'FOCUSED'
  | 'FATIGUED'
  | 'ANXIOUS'
  | 'OVERWHELMED'
  | 'TRUSTING'
  | 'DISCONNECTED'
  | (string & {});

export interface EmotionalSignal {
  /**
   * Normalised intensity between 0 and 1.
   * 0 = no signal, 1 = maximum intensity.
   */
  intensity: number;

  /**
   * Optional heart rate (bpm) or equivalent arousal metric.
   */
  arousal?: number;

  /**
   * Optional self-reported tags such as "excited", "tired".
   */
  tags?: string[];
}

export interface EmotionalSnapshot {
  state: EmotionalState;
  resonance: ResonanceLevel;
  intensity: number; // 0–1
  at: number; // timestamp (ms since epoch)
}

/**
 * Map an intensity + optional hints into a ResonanceLevel.
 */
export function mapIntensityToResonance(signal: EmotionalSignal): ResonanceLevel {
  const { intensity } = signal;

  if (intensity <= 0.25) return 'calm';
  if (intensity <= 0.55) return 'engaged';
  if (intensity <= 0.8) return 'stressed';
  return 'overwhelmed';
}

/**
 * Rough mapping from resonance + tags to an EmotionalState label.
 */
export function deriveEmotionalState(signal: EmotionalSignal): EmotionalState {
  const resonance = mapIntensityToResonance(signal);
  const tags = signal.tags?.map((t) => t.toLowerCase()) ?? [];

  if (tags.includes('tired') || tags.includes('exhausted')) {
    return 'FATIGUED';
  }

  if (tags.includes('anxious') || tags.includes('worried')) {
    return 'ANXIOUS';
  }

  if (tags.includes('overwhelmed')) {
    return 'OVERWHELMED';
  }

  if (tags.includes('curious')) {
    return 'CURIOUS';
  }

  if (tags.includes('focused')) {
    return 'FOCUSED';
  }

  if (tags.includes('calm') || tags.includes('relaxed')) {
    return 'SERENE';
  }

  switch (resonance) {
    case 'calm':
      return 'SERENE';
    case 'engaged':
      return 'CURIOUS';
    case 'stressed':
      return 'ANXIOUS';
    case 'overwhelmed':
      return 'OVERWHELMED';
    default:
      return 'CURIOUS';
  }
}

/**
 * Create a snapshot from a raw signal and timestamp.
 */
export function createSnapshot(signal: EmotionalSignal, at: number = Date.now()): EmotionalSnapshot {
  return {
    state: deriveEmotionalState(signal),
    resonance: mapIntensityToResonance(signal),
    intensity: Math.min(Math.max(signal.intensity, 0), 1),
    at,
  };
}

/**
 * Exponential smoothing for emotional snapshots.
 *
 * alpha in (0, 1]: higher alpha reacts faster but is noisier.
 */
export function smoothSnapshots(
  previous: EmotionalSnapshot | null,
  incoming: EmotionalSnapshot,
  alpha: number = 0.35
): EmotionalSnapshot {
  if (!previous) return incoming;

  const clampedAlpha = alpha <= 0 ? 0.01 : alpha >= 1 ? 1 : alpha;

  const intensity =
    clampedAlpha * incoming.intensity + (1 - clampedAlpha) * previous.intensity;

  // If intensity crosses clear thresholds, allow state to change; otherwise stay stable.
  const resonance = mapIntensityToResonance({ intensity });
  const state =
    resonance === previous.resonance ? previous.state : deriveEmotionalState({ intensity });

  return {
    state,
    resonance,
    intensity,
    at: incoming.at,
  };
}

/**
 * Convenience: take a list of signals and produce a single smoothed snapshot.
 */
export function aggregateSignals(
  signals: EmotionalSignal[],
  alpha: number = 0.35
): EmotionalSnapshot | null {
  if (!signals.length) return null;

  let snapshot = createSnapshot(signals[0]);
  for (let i = 1; i < signals.length; i += 1) {
    const next = createSnapshot(signals[i]);
    snapshot = smoothSnapshots(snapshot, next, alpha);
  }
  return snapshot;
}
