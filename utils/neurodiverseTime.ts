// utils/neurodiverseTime.ts

/**
 * neurodiverseTime()
 *
 * A resonance-aware timing helper used across the Pantheon emotional engine.
 * Higher resonance  → shorter wait.
 * Lower resonance   → longer wait.
 *
 * @param resonance  Number between 0 and 1. If invalid, defaults to 0.5.
 * @param minMs      Minimum delay in milliseconds (defaults to 300ms).
 * @param maxMs      Maximum delay in milliseconds (defaults to 3000ms).
 * @param opts       Optional { bias: 'calm' | 'stress' }
 *
 * @returns number   Delay in ms.
 */

import type { EmotionalState } from '@/utils/time';

export type NeurodiverseBias = 'calm' | 'stress';

export interface NeurodiverseTimeOpts {
  bias?: NeurodiverseBias;
}

/**
 * Base timing primitive.
 *
 * This is used all over the place (middleware, geo service, etc.) to avoid
 * hard-coded timeouts and give neurodivergent users a more forgiving feel.
 */
export function neurodiverseTime(
  resonance?: number,
  minMs?: number,
  maxMs?: number,
  opts?: NeurodiverseTimeOpts
): number {
  // Sensible defaults for calls like neurodiverseTime()
  let r =
    typeof resonance === 'number' && Number.isFinite(resonance)
      ? resonance
      : 0.5;

  // Clamp resonance into [0, 1]
  if (r < 0) r = 0;
  if (r > 1) r = 1;

  let min =
    typeof minMs === 'number' && Number.isFinite(minMs) ? minMs : 300;
  let max =
    typeof maxMs === 'number' && Number.isFinite(maxMs) ? maxMs : 3000;

  // Guard against swapped min/max
  if (max < min) {
    const tmp = max;
    max = min;
    min = tmp;
  }

  let modifier = 0;
  if (opts?.bias === 'calm') modifier = -0.1;
  if (opts?.bias === 'stress') modifier = 0.15;

  // Lower resonance → longer delay
  const factor = 1 - r + modifier;

  const clamped = Math.min(1, Math.max(0, factor));
  const delay = min + (max - min) * clamped;

  return Math.round(delay);
}

// -----------------------------------------------------------------------------
// Higher-level helper: getNeurodiverseTimings()
// -----------------------------------------------------------------------------
//
// Many UI flows need a pair of timings:
// - transitionMs: how long to keep a loading / transition state visible
// - notificationMs: how long to keep a toast / banner visible
//
// This helper derives both from an emotional state so we can keep timings
// consistent and avoid jarring jumps across the app.
// -----------------------------------------------------------------------------

export interface NeurodiverseTimingState {
  transitionMs: number;
  notificationMs: number;
}

export interface NeurodiverseTimingInput {
  resonance: number;
  load?: number; // 0–100; higher = more system load / cognitive load
  context?: 'navigation' | 'booking' | 'support' | 'voice' | 'fallback';
  emotionalState?: EmotionalState | null;
}

export function getNeurodiverseTimings(
  input: NeurodiverseTimingInput
): NeurodiverseTimingState {
  const {
    resonance,
    load = 0,
    context = 'navigation',
    emotionalState,
  } = input;

  // Base bands by context – navigation is snappier, booking/support slower.
  let baseTransitionMs = 400;
  let baseNotificationMs = 2000;

  switch (context) {
    case 'booking':
      baseTransitionMs = 600;
      baseNotificationMs = 2800;
      break;
    case 'support':
      baseTransitionMs = 700;
      baseNotificationMs = 3200;
      break;
    case 'voice':
      baseTransitionMs = 800;
      baseNotificationMs = 3500;
      break;
    case 'fallback':
      baseTransitionMs = 900;
      baseNotificationMs = 3800;
      break;
    case 'navigation':
    default:
      baseTransitionMs = 400;
      baseNotificationMs = 2200;
      break;
  }

  // Normalize emotional state to canonical uppercase form (e.g. 'OVERWHELMED').
  const normalizedState =
    typeof emotionalState === 'string'
      ? emotionalState.toUpperCase()
      : undefined;

  // Emotional state can further bias timings.
  let bias: NeurodiverseBias | undefined;
  if (normalizedState === 'OVERWHELMED') {
    bias = 'calm';
  } else if (normalizedState === 'RUSHED') {
    bias = 'stress';
  }

  const transitionMs = neurodiverseTime(
    resonance,
    baseTransitionMs * 0.5,
    baseTransitionMs * 1.5,
    { bias: bias ?? 'calm' }
  );

  const notificationMs = neurodiverseTime(
    resonance,
    baseNotificationMs * 0.75,
    baseNotificationMs * 1.75,
    {
      // Under heavy load, we stretch a bit more.
      bias: load > 70 ? 'stress' : 'calm',
    }
  );

  return { transitionMs, notificationMs };
}

// Allow both default and named import usage:

/**
 * neurodiverseDate()
 *
 * Lightweight date/time formatter used by Offline components.
 * This does NOT change the behaviour of neurodiverseTime() – it simply
 * offers a friendly label for Date / timestamp inputs.
 */
export function neurodiverseDate(
  value: Date | string | number | null | undefined,
  locale: string = 'en-GB'
): string {
  if (value == null) return '';

  let date: Date;

  if (value instanceof Date) {
    date = value;
  } else if (typeof value === 'string' || typeof value === 'number') {
    date = new Date(value);
  } else {
    return '';
  }

  if (Number.isNaN(date.getTime())) return '';

  return date.toLocaleDateString(locale, {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export default neurodiverseTime;
