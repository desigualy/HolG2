// utils/toneAdjuster.ts

// Local structural types instead of importing from '@/types/emotional'

/**
 * High-level emotional state label.
 * In the rest of the app this might be a string union like:
 * 'CALM' | 'ANXIOUS' | 'FOCUSED' | ...
 * Here we keep it as a string to avoid tight coupling.
 */
export type EmotionState = string;

/**
 * Describes the tone profile for UI/agent responses.
 * All values are expected to be in [0, 100].
 */
export interface ToneProfile {
  pace: number;       // how fast things feel
  warmth: number;     // kindness / friendliness
  complexity: number; // structural / linguistic complexity
  intensity: number;  // emotional intensity
}

/**
 * Config object mapping emotional states to tone adjustments.
 * Each adjustment is a delta (positive or negative) that will be clamped.
 */
export interface EmotionalConfig {
  toneAdjustments: Record<EmotionState, {
    pace: number;
    warmth: number;
    complexity: number;
    intensity: number;
  }>;
}

/**
 * Adjust a tone profile based on the target emotional state.
 */
export const adjustToneForState = (
  currentTone: ToneProfile,
  targetState: EmotionState,
  config: EmotionalConfig
): ToneProfile => {
  const adjustments = config.toneAdjustments[targetState];

  // If we don't have a config for this state, return currentTone unchanged
  if (!adjustments) {
    return currentTone;
  }

  return {
    pace: clamp(currentTone.pace + adjustments.pace, 0, 100),
    warmth: clamp(currentTone.warmth + adjustments.warmth, 0, 100),
    complexity: clamp(currentTone.complexity + adjustments.complexity, 0, 100),
    intensity: clamp(currentTone.intensity + adjustments.intensity, 0, 100),
  };
};

const clamp = (value: number, min: number, max: number): number => {
  return Math.min(Math.max(value, min), max);
};
