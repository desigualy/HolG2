// utils/quantumManager.ts
//
// Quantum-flavoured helper utilities for resonance logic.
// This is a metaphor layer, not real physics. Structurally typed
// here to avoid tight coupling to '@/types/resonance'.

export type QuantumParticle = {
  id?: string;
  spin: number;                // e.g. -1, -0.5, 0.5, 1
  position?: [number, number, number];
  momentum?: [number, number, number];
  [key: string]: unknown;
};

export type EntanglementPair = {
  particleA: QuantumParticle;
  particleB: QuantumParticle;
  separation: number;          // abstract distance metric
  lastSynchronized: Date;
  [key: string]: unknown;
};

export type SuperpositionState = {
  coherenceTime: number;       // ms
  collapseThreshold: number;   // ms
  probabilityAmplitudes: number[]; // 0–1, should sum ~1
  lastUpdated?: Date;
  [key: string]: unknown;
};

export type QuantumState = {
  coherenceTime: number;       // ms
  lastObservation: Date;
  [key: string]: unknown;
};

/**
 * Create an entangled pair of particles with basic spin validation.
 */
export const entangleParticles = (
  particleA: QuantumParticle,
  particleB: QuantumParticle,
  separation: number
): EntanglementPair => {
  // Validate quantum states
  if (Math.abs(particleA.spin - particleB.spin) > 0.5) {
    throw new Error('Quantum spin mismatch');
  }

  if (!Number.isFinite(separation) || separation < 0) {
    throw new Error('Invalid separation distance');
  }

  return {
    particleA,
    particleB,
    separation,
    lastSynchronized: new Date(),
  };
};

/**
 * Measure a superposition state.
 * Returns:
 *  - index of collapsed state (0..n-1), or
 *  - -1 if no collapse occurred.
 */
export const measureSuperposition = (
  state: SuperpositionState
): number => {
  if (!Array.isArray(state.probabilityAmplitudes) || state.probabilityAmplitudes.length === 0) {
    return -1;
  }

  const { coherenceTime, collapseThreshold, probabilityAmplitudes } = state;

  if (collapseThreshold <= 0) {
    // Degenerate case: instant collapse to max amplitude
    const maxAmplitude = Math.max(...probabilityAmplitudes);
    return probabilityAmplitudes.indexOf(maxAmplitude);
  }

  // Calculate probability of collapse based on elapsed coherence
  const collapseProbability = 1 - Math.exp(-coherenceTime / collapseThreshold);

  // Simulate quantum measurement
  if (Math.random() < collapseProbability) {
    const maxAmplitude = Math.max(...probabilityAmplitudes);
    return probabilityAmplitudes.indexOf(maxAmplitude);
  }

  return -1; // No collapse
};

/**
 * Calculate current coherence (0–1) of a quantum state given the current time.
 */
export const calculateCoherence = (
  state: QuantumState,
  currentTime: Date
): number => {
  const elapsed = currentTime.getTime() - state.lastObservation.getTime();

  if (state.coherenceTime <= 0) return 0;

  const raw = Math.exp(-elapsed / state.coherenceTime);

  // Clamp to [0,1] for safety
  return Math.min(1, Math.max(0, raw));
};
