// lib/emotional/emotionalEngine.ts

/**
 * Core emotional engine for Pantheon / HolidayGo2
 * ------------------------------------------------
 * Pure TypeScript, no React. This is the single source of truth
 * for emotional state, resonance, and basic signal handling.
 */

export interface EmotionalState {
  /** -1 (very negative) .. +1 (very positive) */
  valence: number;
  /** 0 (very calm) .. 1 (very activated) */
  arousal: number;
  /** 0 (rested) .. 1 (exhausted) */
  fatigue: number;
  /** 0 (no confidence) .. 1 (high confidence) */
  confidence: number;
  /** semantic tags like "travel", "grief", "excitement" */
  tags: string[];
  /** last update timestamp (ms since epoch) */
  lastUpdated: number;
}

export interface EmotionalShift {
  deltaValence: number;
  deltaArousal: number;
  deltaFatigue?: number;
  deltaConfidence?: number;
  source?: string;
  at: number;
}

export interface EmotionalSignal {
  kind: 'positive' | 'negative';
  label: string;
  magnitude: number; // 0..1
  at: number;
}

export interface EmotionalEngineSnapshot {
  state: EmotionalState;
  currentResonance: number; // 0..1
  oracleTone: string;
  lastShift: EmotionalShift | null;
  recentSignals: EmotionalSignal[];
}

export interface EmotionalEngine {
  getSnapshot(): EmotionalEngineSnapshot;
  updateEmotion(newState: EmotionalState, intensity?: number): EmotionalEngineSnapshot;
  nudgeResonance(delta: number, source?: string): EmotionalEngineSnapshot;
  addSignal(kind: 'positive' | 'negative', label: string, magnitude?: number): EmotionalEngineSnapshot;
  setOracleTone(tone: string): EmotionalEngineSnapshot;
  reset(): EmotionalEngineSnapshot;
  applyResonance<T>(payload: T, toneOverride?: string): T;
}

const clamp = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value));

const clamp01 = (value: number): number => clamp(value, 0, 1);

/**
 * Compute a single 0..1 resonance value from state.
 * This is intentionally simple: valence and confidence help,
 * fatigue drags it down a bit, arousal nudges it.
 */
export const computeResonance = (state: EmotionalState): number => {
  const base = 0.5
    + state.valence * 0.25
    + (state.confidence - 0.5) * 0.2
    - state.fatigue * 0.25
    + (state.arousal - 0.5) * 0.1;

  return clamp01(base);
};

export const createDefaultEmotionalState = (): EmotionalState => {
  const now = Date.now();
  return {
    valence: 0.0,
    arousal: 0.4,
    fatigue: 0.2,
    confidence: 0.5,
    tags: [],
    lastUpdated: now,
  };
};

const normaliseState = (state: EmotionalState): EmotionalState => {
  const now = Date.now();

  return {
    valence: clamp(state.valence, -1, 1),
    arousal: clamp01(state.arousal),
    fatigue: clamp01(state.fatigue),
    confidence: clamp01(state.confidence),
    tags: Array.isArray(state.tags) ? [...state.tags] : [],
    lastUpdated: state.lastUpdated || now,
  };
};

export const createEmotionalEngine = (
  initialState?: Partial<EmotionalState>,
): EmotionalEngine => {
  let state: EmotionalState = normaliseState({
    ...createDefaultEmotionalState(),
    ...(initialState || {}),
  });

  let oracleTone = 'neutral';
  let lastShift: EmotionalShift | null = null;
  let recentSignals: EmotionalSignal[] = [];

  const buildSnapshot = (): EmotionalEngineSnapshot => ({
    state,
    currentResonance: computeResonance(state),
    oracleTone,
    lastShift,
    recentSignals: [...recentSignals],
  });

  const updateEmotion = (
    newState: EmotionalState,
    intensity: number = 1,
  ): EmotionalEngineSnapshot => {
    const i = clamp01(intensity);
    const merged: EmotionalState = {
      valence: state.valence + (newState.valence - state.valence) * i,
      arousal: state.arousal + (newState.arousal - state.arousal) * i,
      fatigue: state.fatigue + (newState.fatigue - state.fatigue) * i,
      confidence: state.confidence + (newState.confidence - state.confidence) * i,
      tags: Array.from(new Set([...state.tags, ...newState.tags])),
      lastUpdated: Date.now(),
    };

    state = normaliseState(merged);
    lastShift = {
      deltaValence: newState.valence - state.valence,
      deltaArousal: newState.arousal - state.arousal,
      deltaFatigue: newState.fatigue - state.fatigue,
      deltaConfidence: newState.confidence - state.confidence,
      source: 'updateEmotion',
      at: Date.now(),
    };

    return buildSnapshot();
  };

  const nudgeResonance = (delta: number, source?: string): EmotionalEngineSnapshot => {
    const current = computeResonance(state);
    const target = clamp01(current + delta);

    // Back-solve a rough valence change to aim toward the new resonance;
    // keep it small so we don’t whipsaw the state.
    const desiredDelta = clamp(target - current, -0.3, 0.3);
    state = normaliseState({
      ...state,
      valence: clamp(state.valence + desiredDelta * 1.2, -1, 1),
      lastUpdated: Date.now(),
    });

    lastShift = {
      deltaValence: desiredDelta,
      deltaArousal: 0,
      deltaFatigue: 0,
      deltaConfidence: 0,
      source: source || 'nudgeResonance',
      at: Date.now(),
    };

    return buildSnapshot();
  };

  const addSignal = (
    kind: 'positive' | 'negative',
    label: string,
    magnitude: number = 0.2,
  ): EmotionalEngineSnapshot => {
    const mag = clamp01(magnitude);

    const valenceDelta = (kind === 'positive' ? 1 : -1) * mag * 0.5;
    const confidenceDelta = (kind === 'positive' ? 1 : -1) * mag * 0.3;

    state = normaliseState({
      ...state,
      valence: clamp(state.valence + valenceDelta, -1, 1),
      confidence: clamp01(state.confidence + confidenceDelta),
      fatigue: clamp01(state.fatigue + (kind === 'positive' ? -0.05 : 0.05)),
      tags: Array.from(new Set([...state.tags, label])),
      lastUpdated: Date.now(),
    });

    const signal: EmotionalSignal = {
      kind,
      label,
      magnitude: mag,
      at: Date.now(),
    };

    recentSignals = [signal, ...recentSignals].slice(0, 20);

    lastShift = {
      deltaValence: valenceDelta,
      deltaArousal: 0,
      deltaFatigue: (kind === 'positive' ? -0.05 : 0.05),
      deltaConfidence: confidenceDelta,
      source: `signal:${label}`,
      at: signal.at,
    };

    return buildSnapshot();
  };

  const setOracleTone = (tone: string): EmotionalEngineSnapshot => {
    oracleTone = tone || 'neutral';
    return buildSnapshot();
  };

  const reset = (): EmotionalEngineSnapshot => {
    state = createDefaultEmotionalState();
    oracleTone = 'neutral';
    lastShift = null;
    recentSignals = [];
    return buildSnapshot();
  };

  const applyResonance = <T,>(payload: T, toneOverride?: string): T => {
    // Hook for future content-tuning based on tone + resonance.
    // For now, we just update oracleTone if a tone is provided
    // and return the payload untouched.
    if (toneOverride) {
      oracleTone = toneOverride;
    }
    return payload;
  };

  return {
    getSnapshot: buildSnapshot,
    updateEmotion,
    nudgeResonance,
    addSignal,
    setOracleTone,
    reset,
    applyResonance,
  };
};
