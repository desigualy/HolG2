// lib/resonanceUtils.ts
import { type type_ResonanceHistoryPoint as ResonanceHistoryPoint } from '@/types/agents';

/**
 * Calculate resonance entropy
 */
export const calculateResonanceEntropy = (values: number[]): number => {
  if (values.length < 2) return 0;

  const mean = values.reduce((sum, val) => sum + val, 0) / values.length;
  const variance =
    values.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) /
    values.length;

  return Math.min(1, Math.sqrt(variance) / 0.5);
};

/**
 * Detect soulprint drift
 */
export const detectSoulprintDrift = (
  history: ResonanceHistoryPoint[],
  currentSoulprint: string
): number => {
  if (history.length === 0) return 0;

  const soulprints = [...new Set(history.map(p => p.soulprint))];
  if (soulprints.length === 1) return 0;

  const different = history.filter(
    p => p.soulprint !== currentSoulprint
  ).length;

  return different / history.length;
};

/**
 * Calculate resonance stability score
 */
export const calculateStabilityScore = (
  history: ResonanceHistoryPoint[],
  currentResonance: number
): number => {
  if (history.length < 5) return 1;

  const last5 = history.slice(-5).map(p => p.value);
  const avg = last5.reduce((sum, val) => sum + val, 0) / last5.length;
  const diff = Math.abs(currentResonance - avg);

  return Math.max(0, 1 - diff * 2);
};
