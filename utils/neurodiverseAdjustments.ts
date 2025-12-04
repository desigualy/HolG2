// utils/neurodiverseAdjustments.ts

/**
 * Neurodiverse-aware adjustments for numeric values.
 *
 * This is deliberately generic: it can be used to adjust
 * scores, durations, or thresholds to be more forgiving or
 * structured depending on the user's profile.
 */

export type NeurodiverseSensitivity = 'low' | 'medium' | 'high';
export type ProcessingSpeed = 'slow' | 'average' | 'fast';

export interface NeurodiversityProfile {
  sensitivity: NeurodiverseSensitivity;
  processingSpeed: ProcessingSpeed;
  prefersStructure: boolean;
}

export interface NeurodiverseContext {
  /**
   * 0–1 cognitive load estimate.
   */
  cognitiveLoad?: number;
  /**
   * Free-form emotional label (e.g. "ANXIOUS", "OVERWHELMED").
   */
  emotionalState?: string;
}

function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return value;
  if (value < min) return min;
  if (value > max) return max;
  return value;
}

/**
 * Overloads support both raw numbers and objects with a `score` property.
 */
export function applyNeurodiverseAdjustments(
  value: number,
  profile?: NeurodiversityProfile,
  context?: NeurodiverseContext
): number;
export function applyNeurodiverseAdjustments<T extends { score: number }>(
  value: T,
  profile?: NeurodiversityProfile,
  context?: NeurodiverseContext
): T;
export function applyNeurodiverseAdjustments(
  value: number | { score: number },
  profile?: NeurodiversityProfile,
  context?: NeurodiverseContext
): number | { score: number } {
  const p: NeurodiversityProfile = profile ?? {
    sensitivity: 'medium',
    processingSpeed: 'average',
    prefersStructure: true,
  };

  const c: NeurodiverseContext = context ?? {};

  let baseScore = typeof value === 'number' ? value : value.score;

  // Normalise into [0, 1] if it looks like a probability.
  const looksLikeProbability = baseScore >= 0 && baseScore <= 1;
  const normalised = looksLikeProbability ? baseScore : 1 / (1 + Math.exp(-baseScore));

  let adjusted = normalised;

  if (p.sensitivity === 'high') {
    const factor = 1.15;
    adjusted = clamp(adjusted / factor, 0, 1);
  } else if (p.sensitivity === 'low') {
    const factor = 0.9;
    adjusted = clamp(adjusted * factor, 0, 1);
  }

  const load = clamp(c.cognitiveLoad ?? 0.4, 0, 1);
  if (load > 0.7) {
    adjusted = clamp(adjusted * 0.8, 0, 1);
  }

  const emo = (c.emotionalState ?? '').toUpperCase();
  if (emo === 'OVERWHELMED' || emo === 'ANXIOUS') {
    adjusted = clamp(adjusted * 0.8, 0, 1);
  }

  if (p.prefersStructure && adjusted > 0.6) {
    adjusted = Math.round(adjusted * 20) / 20; // step of 0.05
  }

  if (!looksLikeProbability) {
    const invLogit = Math.log(adjusted / (1 - adjusted || 1e-6));
    baseScore = invLogit;
  } else {
    baseScore = adjusted;
  }

  if (typeof value === 'number') {
    return baseScore;
  }

  return { ...value, score: baseScore };
}
