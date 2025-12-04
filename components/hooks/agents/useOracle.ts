// services/agents/oracleService.ts
//
// Canonical runtime for the Oracle stabiliser agent.
// This file defines the real, shared types and algorithms
// used by useOracle and any other Oracle-aware components.

import { ResonanceState } from '@/types/emotional.d';

// ---- Core type definitions -----------------------------------

export type Season = 'SPRING' | 'SUMMER' | 'AUTUMN' | 'WINTER';

export interface ResonanceFactors {
  season: Season;
  toneShift: number;
  thematicElements: string[];
  subconsciousTones: string[];
}

export interface CmatrixPattern {
  entropyReduction: number;
  driftCorrection: number;
  valenceShift: number;
  arousalDampener: number;
  continuityBoost: number;
  baselineAdjustment: number;
  baselineDampener: number;
}

export type ResonanceAnomalyType =
  | 'HIGH_ENTROPY'
  | 'SOULPRINT_DRIFT'
  | 'EMOTIONAL_LOOPING';

export interface ResonanceAnomaly {
  type: ResonanceAnomalyType;
  severity: number;
  message?: string;
  timestamp?: number;
}

/**
 * SoulprintSnapshot is deliberately indexable so that we can
 * pass through the richer Soulprint structure from the
 * SoulprintContext while only reading the fields Oracle cares about.
 */
export type SoulprintSnapshot = {
  [key: string]: any;
};

export interface OracleState {
  resonanceFactors: ResonanceFactors;
  cmatrixActive: boolean;
  cmatrixPattern: CmatrixPattern | null;
  lastStabilization: number;
  anomalyHistory: ResonanceAnomaly[];
  seasonalShiftCount: number;
  lastShift: number;
  stabilizationScore: number;
  entropyThreshold: number;
  driftThreshold: number;
}

// ---- Seasonal + tonal helpers --------------------------------

export function calculateSeasonalShift(
  factors: ResonanceFactors,
): ResonanceFactors {
  const now = new Date();
  const month = now.getMonth(); // 0–11

  let season: Season = 'WINTER';
  if (month >= 2 && month <= 4) season = 'SPRING';
  else if (month >= 5 && month <= 7) season = 'SUMMER';
  else if (month >= 8 && month <= 10) season = 'AUTUMN';

  const toneShift =
    season === 'WINTER' ? -0.05 : season === 'SUMMER' ? 0.08 : 0.03;

  const thematicElements: string[] =
    season === 'SPRING'
      ? ['renewal', 'growth']
      : season === 'SUMMER'
      ? ['expansion', 'light']
      : season === 'AUTUMN'
      ? ['transition', 'harvest']
      : ['rest', 'integration'];

  const subconsciousTones: string[] =
    season === 'SPRING'
      ? ['green', 'soft-gold']
      : season === 'SUMMER'
      ? ['blue', 'white-gold']
      : season === 'AUTUMN'
      ? ['amber', 'crisp']
      : ['indigo', 'silver'];

  return {
    ...factors,
    season,
    toneShift,
    thematicElements,
    subconsciousTones,
  };
}

/**
 * Lightweight subconscious tone rotation – keeps visual / tonal
 * hints moving so Oracle never feels statically “stuck”.
 */
export function getSubconsciousTones(
  factors: ResonanceFactors,
): ResonanceFactors {
  const tones = [...factors.subconsciousTones];
  if (tones.length > 1) {
    const first = tones.shift()!;
    tones.push(first);
  }

  return {
    ...factors,
    subconsciousTones: tones,
  };
}

// ---- C-matrix pattern generation -----------------------------

export function generateCmatrixPattern(
  emotional: ResonanceState,
  soulprint: SoulprintSnapshot,
  factors: ResonanceFactors,
): CmatrixPattern {
  const entropy = typeof emotional.entropy === 'number'
    ? emotional.entropy
    : 0.5;

  const drift =
    typeof (emotional as any).soulprintDrift === 'number'
      ? (emotional as any).soulprintDrift
      : typeof (soulprint as any).drift === 'number'
      ? (soulprint as any).drift
      : 0.3;

  const continuityBase =
    typeof (soulprint as any).continuityScore === 'number'
      ? (soulprint as any).continuityScore
      : 0.4;

  return {
    entropyReduction: Math.min(0.4, 0.2 + entropy * 0.3),
    driftCorrection: Math.min(0.3, 0.1 + drift * 0.2),
    valenceShift: factors.toneShift,
    arousalDampener: 0.8,
    continuityBoost: 0.15 + continuityBase * 0.1,
    baselineAdjustment: factors.toneShift * 0.8,
    baselineDampener: 0.85,
  };
}

// ---- Anomaly detection ---------------------------------------

export function detectResonanceAnomalies(
  emotional: ResonanceState,
  soulprint: SoulprintSnapshot,
  state: OracleState,
): ResonanceAnomaly[] {
  const anomalies: ResonanceAnomaly[] = [];

  const entropy = typeof emotional.entropy === 'number'
    ? emotional.entropy
    : 0;

  if (entropy > state.entropyThreshold) {
    anomalies.push({
      type: 'HIGH_ENTROPY',
      severity: Math.min(1, (entropy - state.entropyThreshold) / 0.3),
      message: 'Emotional entropy above threshold',
    });
  }

  const drift =
    typeof (emotional as any).soulprintDrift === 'number'
      ? (emotional as any).soulprintDrift
      : typeof (soulprint as any).drift === 'number'
      ? (soulprint as any).drift
      : 0;

  if (drift > state.driftThreshold) {
    anomalies.push({
      type: 'SOULPRINT_DRIFT',
      severity: Math.min(1, (drift - state.driftThreshold) / 0.3),
      message: 'Soulprint drift above threshold',
    });
  }

  const history = (soulprint as any).recentLoops as
    | { valence: number; arousal: number }[]
    | undefined;

  if (history && history.length >= 3) {
    const lastThree = history.slice(-3);
    const base = lastThree[0];
    const isLooping = lastThree.every((h) => {
      const dv = Math.abs(h.valence - base.valence);
      const da = Math.abs(h.arousal - base.arousal);
      return dv < 0.1 && da < 0.1;
    });

    if (isLooping) {
      anomalies.push({
        type: 'EMOTIONAL_LOOPING',
        severity: 0.6,
        message: 'Recent loops show emotional repetition',
      });
    }
  }

  return anomalies;
}

// ---- Stabilisation side effect hook --------------------------

/**
 * applyStabilizationEffect – hook for Ms Trav-Elle and other
 * travel agents to listen for tone changes. In this core module
 * we simply log; consumers can subscribe to this signal.
 */
export function applyStabilizationEffect(factors: ResonanceFactors): void {
  if (process.env.NODE_ENV === 'development') {
    // eslint-disable-next-line no-console
    console.debug('[Oracle] Stabilization factors applied', factors);
  }
}
