// types/emotional/health.ts

/**
 * Coarse-grained session health classification.
 *
 * This is intentionally separate from the low-level ResonanceLevel
 * used inside emotionalStateDetector.
 */
export type SessionHealthLevel =
  | 'LOW'
  | 'HIGH'
  | 'CRITICAL'
  | 'FRAGMENTED';
