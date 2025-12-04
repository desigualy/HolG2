/* RESONANCE TYPE SYSTEM - Pantheon Ecosystem v1.9 */
/* Licensed under Pantheon Resonance License (PRL) */

/**
 * SAFETY PROTOCOLS
 * 1. Strict resonance level enforcement
 * 2. CMatrix state integrity
 * 3. Emotional resonance mapping
 * 4. Oracle event hardening
 * 5. Quantum entanglement constraints
 */

/* ----------------------------
   CORE RESONANCE ARCHITECTURE
   ---------------------------- */
declare namespace Pantheon {
  /**
   * Resonance state definition
   * @prop {ResonanceLevel} level - Current resonance level
   * @prop {CMatrixState} cmatrix - Oracle CMatrix configuration
   * @prop {EmotionalResonance} emotional - Emotional resonance mapping
   * @prop {QuantumState} quantum - Quantum entanglement state
   */
  interface ResonanceState {
    level: ResonanceLevel;
    cmatrix: CMatrixState;
    emotional: EmotionalResonance;
    quantum: QuantumState;
    stability: number; // 0-100%
    lastCalibration: Date;
    harmonicFrequency: number; // Hz
  }

  /** Resonance levels */
  type ResonanceLevel = 
    | 'alpha'   // 0-25% resonance (ground state)
    | 'beta'    // 26-50% resonance (emerging)
    | 'gamma'   // 51-75% resonance (harmonic)
    | 'delta';  // 76-100% resonance (peak coherence)

  /** Oracle CMatrix configuration */
  interface CMatrixState {
    active: boolean;
    density: number;    // 0-1 scale
    gridSize: [number, number]; // [columns, rows]
    pattern: CMatrixPattern;
    phase: CMatrixPhase;
    driftVelocity: [number, number]; // [x, y] pixels/sec
    opacity: number;    // 0-1 scale
  }

  /** Emotional resonance mapping */
  interface EmotionalResonance {
    userState: EmotionState;
    environmental: EnvironmentResonance;
    temporal: TemporalResonance;
    projection: ResonanceProjection;
  }

  /** Quantum entanglement state */
  interface QuantumState {
    entanglementPairs: EntanglementPair[];
    coherenceTime: number; // ms
    superposition: SuperpositionState;
    lastObservation: Date;
  }

  /* ----------------------------
     SUPPORTING TYPE DEFINITIONS
     ---------------------------- */
  /** CMatrix pattern types */
  type CMatrixPattern = 
    | 'grid'
    | 'radial'
    | 'fractal'
    | 'harmonic'
    | 'chaotic';

  /** CMatrix operational phases */
  type CMatrixPhase = 
    | 'idle'
    | 'stabilizing'
    | 'entraining'
    | 'correcting'
    | 'overload';

  /** Emotional states */
  type EmotionState = 
    | 'calm'
    | 'content'
    | 'alert'
    | 'fatigue'
    | 'overload';

  /** Environmental resonance factors */
  interface EnvironmentResonance {
    location: GeoPoint;
    seasonalTone: SeasonalTone;
    culturalResonance: number; // 0-100%
    ambientEnergy: number;     // 0-100%
  }

  /** Temporal resonance factors */
  interface TemporalResonance {
    timeOfDay: TimeOfDay;
    lunarPhase: LunarPhase;
    seasonalPhase: SeasonalPhase;
    cosmicTime: CosmicTime;
  }

  /** Resonance projection */
  interface ResonanceProjection {
    target: ProjectionTarget;
    intensity: number; // 0-1 scale
    duration: number;  // ms
    projectionVector: [number, number]; // Directional vector
  }

  /** Quantum entanglement pair */
  interface EntanglementPair {
    particleA: QuantumParticle;
    particleB: QuantumParticle;
    separation: number; // km
    lastSynchronized: Date;
  }

  /** Quantum superposition state */
  interface SuperpositionState {
    states: number;    // Number of superposed states
    probabilityAmplitudes: number[];
    collapseThreshold: number;
  }

  /* ----------------------------
     ENUMERATED TYPES
     ---------------------------- */
  type SeasonalTone = 
    | 'vernal'    // Spring resonance
    | 'estival'   // Summer resonance
    | 'autumnal'  // Autumn resonance
    | 'hibernal'; // Winter resonance

  type TimeOfDay = 
    | 'dawn'
    | 'morning'
    | 'noon'
    | 'afternoon'
    | 'dusk'
    | 'night'
    | 'midnight';

  type LunarPhase = 
    | 'new'
    | 'waxing-crescent'
    | 'first-quarter'
    | 'waxing-gibbous'
    | 'full'
    | 'waning-gibbous'
    | 'last-quarter'
    | 'waning-crescent';

  type SeasonalPhase = 
    | 'early'
    | 'mid'
    | 'late'
    | 'transition';

  type CosmicTime = 
    | 'galactic-day'
    | 'galactic-night'
    | 'void-phase';

  type ProjectionTarget = 
    | 'MsTravElle'
    | 'CartElle'
    | 'Ch@'
    | 'user-interface'
    | 'quantum-channel';

  interface QuantumParticle {
    id: string;
    spin: number;
    polarization: [number, number, number]; // 3D vector
    energyLevel: number;
    lastMeasured: Date;
  }

  type GeoPoint = [number, number]; // [longitude, latitude]

  /* ----------------------------
     RESONANCE EVENT TYPES
     ---------------------------- */
  type ResonanceEvent = 
    | LevelShiftEvent
    | CMatrixActivationEvent
    | EntanglementEvent
    | ProjectionEvent
    | CalibrationEvent
    | StabilizationEvent;

  /** Resonance level shift */
  interface LevelShiftEvent {
    type: 'level-shift';
    from: ResonanceLevel;
    to: ResonanceLevel;
    delta: number; // Percentage change
    trigger: LevelShiftTrigger;
    harmonicRipple: number; // 0-1 scale
  }

  /** CMatrix activation */
  interface CMatrixActivationEvent {
    type: 'cmatrix-activation';
    phase: CMatrixPhase;
    density: number;
    pattern: CMatrixPattern;
    duration: number; // ms
    stabilizationGain: number; // 0-100%
  }

  /** Quantum entanglement */
  interface EntanglementEvent {
    type: 'entanglement';
    particles: [string, string]; // Particle IDs
    separation: number; // km
    coherenceTime: number; // ms
    quantumState: QuantumStateSnapshot;
  }

  /** Resonance projection */
  interface ProjectionEvent {
    type: 'projection';
    target: ProjectionTarget;
    intensity: number;
    vector: [number, number];
    success: boolean;
    feedback: ProjectionFeedback;
  }

  /** Resonance calibration */
  interface CalibrationEvent {
    type: 'calibration';
    parameters: CalibrationParameters;
    previousStability: number;
    newStability: number;
    harmonicAdjustment: number; // Hz
  }

  /** Stabilization event */
  interface StabilizationEvent {
    type: 'stabilization';
    resonanceLevel: ResonanceLevel;
    duration: number; // ms
    entropyReduction: number; // 0-100%
    harmonicConvergence: number; // 0-1 scale
  }

  /* ----------------------------
     EVENT SUPPORT TYPES
     ---------------------------- */
  type LevelShiftTrigger = 
    | 'user-emotion'
    | 'temporal-shift'
    | 'oracle-directive'
    | 'quantum-fluctuation'
    | 'manual-override';

  interface QuantumStateSnapshot {
    superposition: number;
    entanglement: number;
    coherence: number;
  }

  type ProjectionFeedback = 
    | 'success'
    | 'partial'
    | 'mismatch'
    | 'overload'
    | 'quantum-interference';

  interface CalibrationParameters {
    emotionalWeight: number; // 0-1
    temporalWeight: number;  // 0-1
    quantumWeight: number;   // 0-1
    environmentalWeight: number; // 0-1
  }

  /* ----------------------------
     RESONANCE CONFIGURATION
     ---------------------------- */
  interface ResonanceConfig {
    levelThresholds: {
      alpha: { min: 0; max: 25 };
      beta: { min: 26; max: 50 };
      gamma: { min: 51; max: 75 };
      delta: { min: 76; max: 100 };
    };
    cmatrix: {
      defaultDensity: number;
      gridSizes: {
        [pattern in CMatrixPattern]: [number, number];
      };
      phaseDurations: {
        [phase in CMatrixPhase]: number; // ms
      };
    };
    quantum: {
      maxEntanglementDistance: number; // km
      minCoherenceTime: number; // ms
      collapseThresholds: {
        [level in ResonanceLevel]: number;
      };
    };
    projection: {
      maxIntensity: {
        [target in ProjectionTarget]: number;
      };
      cooldownPeriods: {
        [target in ProjectionTarget]: number; // ms
      };
    };
  }
}

/* ----------------------------
   EXPORTED TYPE REFERENCES
   ---------------------------- */
export type ResonanceState = Pantheon.ResonanceState;
export type ResonanceLevel = Pantheon.ResonanceLevel;
export type CMatrixState = Pantheon.CMatrixState;
export type EmotionalResonance = Pantheon.EmotionalResonance;
export type QuantumState = Pantheon.QuantumState;
export type ResonanceEvent = Pantheon.ResonanceEvent;
export type ResonanceConfig = Pantheon.ResonanceConfig;
export type GeoPoint = Pantheon.GeoPoint;
export type CMatrixPattern = Pantheon.CMatrixPattern;
export type CMatrixPhase = Pantheon.CMatrixPhase;
export type SeasonalTone = Pantheon.SeasonalTone;
export type ProjectionTarget = Pantheon.ProjectionTarget;

export type UIDensity = 'minimal' | 'balanced' | 'focused' | 'dense';
export type AnimationIntensity = 'none' | 'subtle' | 'gentle' | 'moderate' | 'high';
export type ColorContrast = 'low' | 'medium' | 'medium-high' | 'high' | 'very-high';
export type ContentComplexity = 'minimal' | 'simplified' | 'normal' | 'detailed';
export type AgentBehavior = 'standard' | 'calming' | 'protective' | 'engaged';
export type VoicePacing = 'slowest' | 'slower' | 'moderate' | 'faster';

export interface ResonanceMapping {
  uiDensity: UIDensity;
  animationIntensity: AnimationIntensity;
  colorContrast: ColorContrast;
  contentComplexity: ContentComplexity;
  toneProfile: string;
  cognitiveLoadReduction: number; // 0-1 scale
  agentBehavior: AgentBehavior;
  voicePacing: VoicePacing;
}