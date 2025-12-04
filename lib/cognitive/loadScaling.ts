// lib/cognitive/loadScaling.ts

import { CognitiveLoadLevel } from '@/types/user';

/**
 * Adjusts a numeric score (0–1 or 0–100) based on cognitive load.
 * This is used by soulprint and emotional services to tune intensity.
 */
export function applyCognitiveLoadScaling(
  value: number,
  load: CognitiveLoadLevel
): number {
  if (!Number.isFinite(value)) return value;

  const base = value;
  const factor =
    load === 'CRITICAL'
      ? 0.6
      : load === 'HIGH'
      ? 0.75
      : load === 'MEDIUM'
      ? 0.9
      : 1.0;

  const scaled = base * factor;
  return scaled;
}
