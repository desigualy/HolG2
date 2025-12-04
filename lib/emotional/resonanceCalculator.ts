// lib/emotional/resonanceCalculator.ts

/**
 * Resonance scoring utilities.
 *
 * Responsible for turning user/session metrics into a single
 * resonance score between 0 and 1, plus some helper transforms.
 */

export interface ResonanceInputs {
  /**
   * Emotional intensity (0–1).
   */
  emotionalIntensity: number;

  /**
   * Cognitive load (0–1).
   * 0 = very light, 1 = extremely heavy.
   */
  cognitiveLoad?: number;

  /**
   * Trust / safety feeling (0–1).
   */
  trustLevel?: number;

  /**
    * Optional recency factor (0–1).
    * Higher means more recent / relevant.
    */
  recency?: number;
}

export interface ResonanceScore {
  value: number; // 0–1
  /**
   * Quick label for UI.
   */
  band: 'low' | 'medium' | 'high';
}

function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0;
  if (value < 0) return 0;
  if (value > 1) return 1;
  return value;
}

/**
 * Calculate a single resonance score from multiple inputs.
 */
export function calculateResonance(inputs: ResonanceInputs): ResonanceScore {
  const emotional = clamp01(inputs.emotionalIntensity);
  const cognitive = clamp01(inputs.cognitiveLoad ?? 0.4);
  const trust = clamp01(inputs.trustLevel ?? 0.6);
  const recency = clamp01(inputs.recency ?? 0.7);

  // Emotional intensity and trust are "positive" dimensions.
  // Cognitive load reduces resonance when very high.
  const effectiveCognitive = 1 - cognitive * 0.7;

  const weighted =
    emotional * 0.45 +
    trust * 0.3 +
    effectiveCognitive * 0.15 +
    recency * 0.1;

  const value = clamp01(weighted);

  let band: ResonanceScore['band'] = 'low';
  if (value >= 0.7) band = 'high';
  else if (value >= 0.4) band = 'medium';

  return { value, band };
}

/**
 * Apply a gentle decay to a resonance score over time.
 *
 * `ageMs` is the age of the reading.
 */
export function decayResonance(value: number, ageMs: number, halfLifeMs: number = 5 * 60 * 1000) {
  const v = clamp01(value);
  if (ageMs <= 0 || halfLifeMs <= 0) return v;

  const decayFactor = Math.pow(0.5, ageMs / halfLifeMs);
  return clamp01(v * decayFactor);
}

// ---------------------------------------------------------------------------
// Session-level resonance helper
// ---------------------------------------------------------------------------

const SESSION_RESONANCE_KEY = 'hg2_session_resonance';

/**
 * Get the current session's resonance score.
 * This is a safe, client-side implementation that won't blow up on the server.
 */
export async function getSessionResonance(): Promise<number | null> {
  try {
    if (typeof window === 'undefined') {
      // On the server we can't see localStorage – treat as "no signal yet".
      return null;
    }

    const stored = window.localStorage.getItem(SESSION_RESONANCE_KEY);
    if (!stored) return null;

    const value = Number(stored);
    if (Number.isNaN(value)) return null;

    return value;
  } catch (err) {
    // eslint-disable-next-line no-console
    console.warn('[resonanceCalculator] getSessionResonance failed', err);
    return null;
  }
}

/**
 * Optional setter you can call from hooks when you recompute resonance.
 */
export function setSessionResonance(value: number): void {
  try {
    if (typeof window === 'undefined') return;
    window.localStorage.setItem(SESSION_RESONANCE_KEY, String(value));
  } catch (err) {
    // eslint-disable-next-line no-console
    console.warn('[resonanceCalculator] setSessionResonance failed', err);
  }
}

