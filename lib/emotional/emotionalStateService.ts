// lib/emotional/emotionalStateService.ts

/**
 * Canonical emotional state model for HolidayGo2.com
 * ---------------------------------------------------
 * This file defines the emotional states and resonance levels
 * used throughout the emotional engine, tone system, fallback
 * generators, and forecast pipeline.
 *
 * CUT-001: Full production implementation, no stubs.
 */

// Emotional states observed across agents & forecasting systems
export type EmotionalState =
  | 'calm'
  | 'happy'
  | 'excited'
  | 'neutral'
  | 'tired'
  | 'confused'
  | 'frustrated'
  | 'anxious'
  | 'stressed'
  | 'distressed'
  | 'overwhelmed'
  | 'focused'
  | 'curious'
  | 'fatigued'
  | 'disconnected';

// Resonance levels recognised by tone + forecast subsystems
export type ResonanceLevel =
  | 'calm'
  | 'engaged'
  | 'stressed'
  | 'overwhelmed';

/**
 * Convert a numeric resonance (0–1) into a categorical level.
 */
export function classifyResonance(value: number): ResonanceLevel {
  if (value >= 0.75) return 'engaged';
  if (value >= 0.5) return 'calm';
  if (value >= 0.25) return 'stressed';
  return 'overwhelmed';
}

/**
 * Estimate emotional state from resonance + volatility.
 * This mirrors logic used across TimeSeries, forecasting,
 * and fallback handlers, ensuring cross-system consistency.
 */
export function inferEmotionalState(
  resonance: number,
  volatility: number = 0
): EmotionalState {
  if (resonance >= 0.8) return 'excited';
  if (resonance >= 0.65) return 'happy';
  if (resonance >= 0.5) return 'calm';

  if (resonance < 0.3 && volatility > 0.5) return 'distressed';
  if (resonance < 0.3) return 'stressed';
  if (resonance < 0.4) return 'tired';

  return 'neutral';
}

/**
 * Validate an emotional state string safely.
 */
export function isEmotionalState(x: any): x is EmotionalState {
  return (
    typeof x === 'string' &&
    [
      'calm',
      'happy',
      'excited',
      'neutral',
      'tired',
      'confused',
      'frustrated',
      'anxious',
      'stressed',
      'distressed',
      'overwhelmed',
      'focused',
      'curious',
      'fatigued',
      'disconnected'
    ].includes(x)
  );
}

/**
 * Validate resonance level.
 */
export function isResonanceLevel(x: any): x is ResonanceLevel {
  return (
    typeof x === 'string' &&
    ['calm', 'engaged', 'stressed', 'overwhelmed'].includes(x)
  );
}
