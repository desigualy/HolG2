// utils/resonanceValidator.ts
//
// Resonance level validation helpers.
// Kept structurally typed here to avoid tight coupling
// to '@/types/resonance' runtime values.

export type ResonanceLevel = 'alpha' | 'beta' | 'gamma' | 'delta';

export interface LevelShiftEvent {
  from: ResonanceLevel;
  to: ResonanceLevel;
  delta: number;           // 0–100 resonance delta
  harmonicRipple: number;  // 0–1 normalised ripple
  // Allow extra diagnostic fields without breaking consumers
  [key: string]: unknown;
}

// Canonical order of levels for shift validation
const LEVEL_ORDER: ResonanceLevel[] = ['alpha', 'beta', 'gamma', 'delta'];

// Thresholds per level for validating shift events
const LEVEL_THRESHOLDS: Record<ResonanceLevel, { min: number; max: number }> = {
  alpha: { min: 0, max: 25 },
  beta: { min: 26, max: 50 },
  gamma: { min: 51, max: 75 },
  delta: { min: 76, max: 100 },
};

export const isValidLevelShift = (
  current: ResonanceLevel,
  target: ResonanceLevel
): boolean => {
  const currentIndex = LEVEL_ORDER.indexOf(current);
  const targetIndex = LEVEL_ORDER.indexOf(target);

  // If either isn't found, treat as invalid
  if (currentIndex === -1 || targetIndex === -1) return false;

  // Allow only adjacent level shifts
  return Math.abs(currentIndex - targetIndex) <= 1;
};

export const validateLevelShiftEvent = (event: LevelShiftEvent): boolean => {
  const fromThreshold = LEVEL_THRESHOLDS[event.from];
  const toThreshold = LEVEL_THRESHOLDS[event.to];

  // If somehow an invalid level slipped through, fail fast
  if (!fromThreshold || !toThreshold) return false;

  return (
    event.delta >= fromThreshold.min &&
    event.delta <= fromThreshold.max &&
    event.delta >= toThreshold.min &&
    event.delta <= toThreshold.max
  );
};

export const isStableShift = (event: LevelShiftEvent): boolean => {
  // Max allowed ripple for a shift to be considered stable
  return event.harmonicRipple < 0.3;
};
