// utils/math.ts

/**
 * Clamp a number between a minimum and maximum.
 *
 * If min > max, the bounds are swapped to avoid surprises.
 */
export function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return value;

  let lower = min;
  let upper = max;

  if (lower > upper) {
    const tmp = lower;
    lower = upper;
    upper = tmp;
  }

  if (value < lower) return lower;
  if (value > upper) return upper;
  return value;
}

/**
 * Compute a (weighted) average of a list of numbers.
 *
 * - If no weights are provided or the lengths don't match, falls back to
 *   a simple arithmetic mean.
 * - If all weights are zero, falls back to arithmetic mean.
 * - Empty input returns 0 (safe default for UX-related metrics).
 */
export function weightedAverage(values: number[], weights?: number[]): number {
  if (!Array.isArray(values) || values.length === 0) {
    return 0;
  }

  if (!weights || weights.length !== values.length) {
    const sum = values.reduce((acc, v) => acc + v, 0);
    return sum / values.length;
  }

  let weightedSum = 0;
  let weightSum = 0;

  for (let i = 0; i < values.length; i += 1) {
    const v = values[i];
    const w = weights[i];

    if (!Number.isFinite(v) || !Number.isFinite(w)) continue;

    weightedSum += v * w;
    weightSum += Math.abs(w);
  }

  if (weightSum === 0) {
    const sum = values.reduce((acc, v) => acc + v, 0);
    return sum / values.length;
  }

  return weightedSum / weightSum;
}

export default {
  clamp,
  weightedAverage,
};
