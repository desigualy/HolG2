// services/agents/oracleService.ts

/**
 * Local structural types for Oracle.
 * Decoupled from the broken global *.d types so this file compiles cleanly.
 */

export type Season = 'SPRING' | 'SUMMER' | 'AUTUMN' | 'WINTER';

export interface ResonanceFactors {
  season: Season;
  toneShift: number;
  thematicElements: string[];
  subconsciousTones: string[];
  [key: string]: unknown;
}

export interface ResonanceState {
  entropy: number;   // 0–1
  valence: number;   // -1 (very negative) to +1 (very positive)
  timestamp?: number;
}

export type ResonanceAnomalyType =
  | 'HIGH_ENTROPY'
  | 'SOULPRINT_DRIFT'
  | 'EMOTIONAL_LOOPING';

export interface ResonanceAnomaly {
  type: ResonanceAnomalyType;
  severity: number; // 0–1
  timestamp: number;
}

export interface OracleState {
  entropyThreshold: number; // e.g. 0.7
  driftThreshold: number;   // e.g. 0.6
  anomalyHistory: ResonanceAnomaly[];
}

export interface SoulprintSnapshot {
  id?: string;
  continuityScore?: number; // 0–1, higher = more stable
  cognitiveProfile?: {
    sensorySensitivity: number; // 0–1
    [key: string]: unknown;
  };
  [key: string]: unknown;
}

export interface CmatrixPattern {
  id: string;
  baseFrequency: number;
  entropyReduction: number;
  driftCorrection: number;
  valenceShift: number;
  arousalDampener: number;
  continuityBoost: number;
  baselineAdjustment: number;
  baselineDampener: number;
  duration: number; // ms
  resonanceSignature: string;
}

// Seasonal definitions
const SEASONS: Season[] = ['SPRING', 'SUMMER', 'AUTUMN', 'WINTER'];

// Season transition matrix (kept for future use if needed)
const SEASON_TRANSITIONS: Record<Season, Season> = {
  WINTER: 'SPRING',
  SPRING: 'SUMMER',
  SUMMER: 'AUTUMN',
  AUTUMN: 'WINTER',
};

// Seasonal tone profiles
const SEASONAL_TONES: Record<Season, ResonanceFactors> = {
  SPRING: {
    season: 'SPRING',
    toneShift: 0.15,
    thematicElements: ['renewal', 'blossoms', 'awakening'],
    subconsciousTones: ['pastel', 'fresh'],
  },
  SUMMER: {
    season: 'SUMMER',
    toneShift: 0.25,
    thematicElements: ['vibrance', 'long days', 'warmth'],
    subconsciousTones: ['vibrant', 'sunlit'],
  },
  AUTUMN: {
    season: 'AUTUMN',
    toneShift: -0.05,
    thematicElements: ['transition', 'harvest', 'golden light'],
    subconsciousTones: ['amber', 'crisp'],
  },
  WINTER: {
    season: 'WINTER',
    toneShift: -0.15,
    thematicElements: ['introspection', 'stillness', 'renewal'],
    subconsciousTones: ['cool', 'serene'],
  },
};

// Anomaly thresholds
const ANOMALY_THRESHOLDS = {
  HIGH_ENTROPY: 0.7,
  SOULPRINT_DRIFT: 0.6,
  EMOTIONAL_LOOPING: 300_000, // 5 minutes in same state
  RESONANCE_DECAY: 0.3,
};

/**
 * Calculate seasonal shift based on current date
 */
export const calculateSeasonalShift = (
  current: ResonanceFactors
): ResonanceFactors => {
  const now = new Date();
  const month = now.getMonth();

  // Determine current season
  let season: Season;
  if (month < 2 || month === 11) season = 'WINTER';
  else if (month < 5) season = 'SPRING';
  else if (month < 8) season = 'SUMMER';
  else season = 'AUTUMN';

  const base = SEASONAL_TONES[season];

  // If season changed, snap to profile
  if (current.season !== season) {
    return {
      ...base,
      // preserve any custom keys that might be attached
      ...current,
      season,
      toneShift: base.toneShift,
      thematicElements: [...base.thematicElements],
      subconsciousTones: [...base.subconsciousTones],
    };
  }

  // Gradual shift within season
  const progress = (now.getDate() / 30) * 0.5; // 0–0.5 shift magnitude
  const existingSub = Array.isArray(current.subconsciousTones)
    ? current.subconsciousTones
    : [];
  const seasonalSub = base.subconsciousTones ?? [];

  return {
    ...current,
    season,
    toneShift: base.toneShift * (1 + progress),
    subconsciousTones: [...existingSub, ...seasonalSub].slice(0, 3),
  };
};

/**
 * Detect resonance anomalies
 */
export const detectResonanceAnomalies = (
  emotionalState: ResonanceState | null,
  soulprint: SoulprintSnapshot,
  oracleState: OracleState
): ResonanceAnomaly[] => {
  const anomalies: ResonanceAnomaly[] = [];
  const now = Date.now();

  if (!emotionalState) return anomalies;

  // High entropy detection
  if (emotionalState.entropy > (oracleState.entropyThreshold ?? ANOMALY_THRESHOLDS.HIGH_ENTROPY)) {
    anomalies.push({
      type: 'HIGH_ENTROPY',
      severity: emotionalState.entropy,
      timestamp: now,
    });
  }

  // Soulprint drift detection
  const continuity = soulprint.continuityScore ?? 1;
  const driftThreshold = oracleState.driftThreshold ?? ANOMALY_THRESHOLDS.SOULPRINT_DRIFT;

  if (continuity < driftThreshold) {
    anomalies.push({
      type: 'SOULPRINT_DRIFT',
      severity: 1 - continuity,
      timestamp: now,
    });
  }

  // Emotional looping detection (same anomaly repeating too quickly)
  if (oracleState.anomalyHistory.length > 0) {
    const lastAnomaly =
      oracleState.anomalyHistory[oracleState.anomalyHistory.length - 1];

    if (
      lastAnomaly.type === 'EMOTIONAL_LOOPING' &&
      now - lastAnomaly.timestamp < ANOMALY_THRESHOLDS.EMOTIONAL_LOOPING
    ) {
      anomalies.push({
        type: 'EMOTIONAL_LOOPING',
        severity: 0.8,
        timestamp: now,
      });
    }
  }

  return anomalies;
};

/**
 * Generate Cmatrix stabilization pattern
 */
export const generateCmatrixPattern = (
  emotionalState: ResonanceState,
  soulprint: SoulprintSnapshot,
  resonance: ResonanceFactors
): CmatrixPattern => {
  const subTones = Array.isArray(resonance.subconsciousTones)
    ? resonance.subconsciousTones
    : [];
  const themes = Array.isArray(resonance.thematicElements)
    ? resonance.thematicElements
    : [];

  // Base pattern
  const pattern: CmatrixPattern = {
    id: `cmatrix-${Date.now()}`,
    baseFrequency: 0.5,
    entropyReduction: 0.15,
    driftCorrection: 0.1,
    valenceShift: 0.05,
    arousalDampener: 0.9,
    continuityBoost: 0.07,
    baselineAdjustment: 0.03,
    baselineDampener: 0.95,
    duration: 90_000,
    resonanceSignature: [...subTones, ...themes].join('-'),
  };

  // Adjust based on emotional state
  if (emotionalState.entropy > 0.75) {
    pattern.entropyReduction = 0.25;
    pattern.baseFrequency = 0.6;
  }

  if (emotionalState.valence < -0.5) {
    pattern.valenceShift = 0.1;
  }

  // Adjust based on soulprint sensory profile
  const sensory =
    soulprint.cognitiveProfile?.sensorySensitivity ?? 0.7;

  if (sensory < 0.7) {
    pattern.baseFrequency = 0.4;
    pattern.arousalDampener = 0.85;
  }

  return pattern;
};

/**
 * Apply stabilization effect to emotional context
 * (placeholder for real broadcast into EmotionalResonance context)
 */
export const applyStabilizationEffect = (factors: ResonanceFactors) => {
  // Wire into emotional context / He@l when ready.
  // For now, just acknowledge.
  void factors;
  return { success: true };
};

/**
 * Get subconscious tones for infusion – rotates tones gently.
 */
export const getSubconsciousTones = (
  current: ResonanceFactors
): ResonanceFactors => {
  const tones = Array.isArray(current.subconsciousTones)
    ? current.subconsciousTones
    : [];

  if (tones.length === 0) return current;

  return {
    ...current,
    subconsciousTones: [...tones.slice(1), tones[0]],
  };
};
