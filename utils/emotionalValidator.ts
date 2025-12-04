// utils/emotionalValidator.ts

// Local structural types – decoupled from '@/types/emotional'

export type EmotionState =
  | 'calm'
  | 'content'
  | 'alert'
  | 'fatigue'
  | 'overload'
  | (string & {}); // allow future states without breaking

export type ResonanceLevel = 'alpha' | 'beta' | 'gamma' | 'delta';

export interface StateTransition {
  from: EmotionState;
  to: EmotionState;
  resonanceShift: {
    delta: number; // numeric magnitude of shift
    [key: string]: unknown;
  };
  [key: string]: unknown;
}

const VALID_TRANSITIONS: Record<EmotionState, EmotionState[]> = {
  calm: ['content', 'alert', 'fatigue'],
  content: ['calm', 'alert'],
  alert: ['calm', 'overload'],
  fatigue: ['calm', 'overload'],
  overload: ['calm'], // Requires special reset
};

/**
 * Check if an emotional state transition is allowed.
 */
export const isValidTransition = (
  current: EmotionState,
  next: EmotionState
): boolean => {
  const allowed = VALID_TRANSITIONS[current];
  if (!allowed) return false;
  return allowed.includes(next);
};

/**
 * Validate that resonance only shifts by one level step.
 */
export const validateResonanceShift = (
  current: ResonanceLevel,
  next: ResonanceLevel
): boolean => {
  const RESONANCE_ORDER: ResonanceLevel[] = ['alpha', 'beta', 'gamma', 'delta'];
  const currentIdx = RESONANCE_ORDER.indexOf(current);
  const nextIdx = RESONANCE_ORDER.indexOf(next);

  if (currentIdx === -1 || nextIdx === -1) return false;

  return Math.abs(currentIdx - nextIdx) <= 1;
};

/**
 * Check if a transition is “stable” based on max allowed volatility.
 */
export const isStableTransition = (transition: StateTransition): boolean => {
  // Maximum allowed mood volatility during transition
  const MAX_VOLATILITY = 30;
  return typeof transition.resonanceShift?.delta === 'number'
    ? transition.resonanceShift.delta <= MAX_VOLATILITY
    : false;
};
