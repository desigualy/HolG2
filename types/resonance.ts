// types/resonance.ts

/**
 * Mapping that determines how pacing, clarity, and interaction
 * adjust based on emotional resonance & cognitive signal.
 */
export interface ResonanceMapping {
  /** How the voice should adjust its pacing */
  voicePacing: 'faster' | 'normal' | 'slower' | 'slowest';

  /** Emotional intensity modifier (0–1) */
  intensity: number;

  /** How much articulation/clarity to boost (0–1) */
  clarityBoost: number;

  /** Reduction factor for cognitive load during TTS (0–1) */
  cognitiveLoadReduction: number;

  /** Current resonance level (0–100) */
  resonanceLevel: number;
}

/**
 * ResonanceState – Represents the state of resonance during the interaction
 */
export interface ResonanceState {
  level: ResonanceLevel; // This could be 'calm', 'stressed', etc.
  intensity: number;
  clarityBoost: number;
  cognitiveLoadReduction: number;
  resonanceLevel: number; // Level from 0 to 100
}

/**
 * ResonanceLevel – Represents the possible levels of resonance
 */
export type ResonanceLevel = 'low' | 'medium' | 'high';

/**
 * CMatrixState – Represents the configuration or state of the CMatrix
 */
export interface CMatrixState {
  matrix: number[][]; // Example matrix
  config: Record<string, any>; // Example configuration data
}

/**
 * ResonanceEvent – Represents events related to resonance changes
 */
export interface ResonanceEvent {
  type: 'shift' | 'calibration' | 'projection'; // Event type
  payload: any; // Additional data associated with the event
}

/**
 * Backwards-compatibility alias for older generator code.
 */
export type type_ResonanceMapping = ResonanceMapping;
