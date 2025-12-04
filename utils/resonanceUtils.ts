// utils/resonanceUtils.ts

/**
 * Resonance utilities used across emotional, cognitive, and soulprint layers.
 *
 * This file provides:
 *  - estimateResonanceFromLog (required by soulprintId.ts)
 *  - clampResonance (safety)
 *  - mergeResonanceSamples (optional for agents)
 */

export interface ResonanceEvent {
  resonance?: number;
  timestamp?: string | number | Date;
}

/**
 * Safely clamp any value to 0–1.
 */
export function clampResonance(n: number): number {
  if (Number.isNaN(n)) return 0.5;
  if (n < 0) return 0;
  if (n > 1) return 1;
  return n;
}

/**
 * Estimate the user’s current emotional resonance from a recent log.
 * 
 * Logic:
 *  - Take last 10 events (most relevant)
 *  - Weight more recent events higher (linear decay)
 *  - Default resonance = 0.5 (neutral)
 */
export function estimateResonanceFromLog(
  events: ResonanceEvent[]
): number {
  if (!Array.isArray(events) || events.length === 0) {
    return 0.5; // neutral fallback
  }

  const recent = events.slice(-10); // keep last 10
  if (recent.length === 0) return 0.5;

  let weightSum = 0;
  let weightedTotal = 0;

  for (let i = 0; i < recent.length; i++) {
    const evt = recent[i];
    const r = clampResonance(typeof evt.resonance === 'number' ? evt.resonance : 0.5);

    // newer events get higher weight
    const weight = (i + 1) / recent.length;

    weightedTotal += r * weight;
    weightSum += weight;
  }

  return clampResonance(weightedTotal / weightSum);
}

/**
 * Merge multiple resonance readings into a stable value.
 * Simple averaging with clamp.
 */
export function mergeResonanceSamples(values: number[]): number {
  if (!values || values.length === 0) return 0.5;
  const sum = values.reduce((a, b) => a + (Number(b) || 0), 0);
  return clampResonance(sum / values.length);
}

export default {
  estimateResonanceFromLog,
  clampResonance,
  mergeResonanceSamples,
};
