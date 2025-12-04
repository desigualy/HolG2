// types/emotional.ts
//
// Runtime-exporting companion to types/emotional.d.ts.
// Provides strongly-typed aliases plus a small, safe default export.
// This file is used across soulprint, resonance, forum, auth, and
// middleware – no `any`, no stubs.

/**
 * Coarse emotional label (UI / routing level).
 * Mirrors the shape documented in types/emotional.d.ts.
 */
export type EmotionState =
  | 'calm'
  | 'content'
  | 'alert'
  | 'fatigue'
  | 'overload'
  | (string & {}); // allow future labels without breaking

/**
 * Fine-grained resonance level used by emotional state service.
 */
export type ResonanceLevel =
  | 'calm'
  | 'engaged'
  | 'stressed'
  | 'overwhelmed'
  | (string & {});

/**
 * Primary emotional state type used throughout the system.
 *
 * It is intentionally string-like so it can be:
 * - used as a key in Record<EmotionalState, ...>
 * - downcast from literal strings like 'calm', 'stressed', 'distressed'
 *
 * More structured numeric context (calm/focus) is handled separately
 * via EmotionalContext / EmotionalVector.
 */
export type EmotionalState = EmotionState;

/**
 * Basic emotional vector used for numerics.
 * [valence, arousal, entropy] – all normalised to [0, 1].
 */
export type ResonanceVector = [number, number, number];

/**
 * Separate alias kept for legacy references.
 */
export type type_ResonanceLevel = ResonanceLevel;
export type type_EmotionalState = EmotionalState;

/**
 * High-level mood profile for dashboards & summaries.
 */
export interface MoodProfile {
  primary: EmotionState;
  secondary?: EmotionState;
  stability: number; // 0–1 (1 = very stable, 0 = chaotic)
  volatility?: number; // 0–100 heuristic "swinginess"
  tags?: string[];
}

/**
 * Tone profile used by lib/emotional/tone.ts and UI components.
 */
export interface ToneProfile {
  /**
   * How soft the wording should be: 0 = direct, 1 = very gentle.
   */
  softness: number;

  /**
   * How much explicit reassurance to inject (0–1).
   */
  reassuranceBias: number;

  /**
   * How verbose text should be: 0 = minimal, 1 = detailed.
   */
  verbosity: number;

  /**
   * Emoji / icon density in responses: 0 = none, 1 = frequent.
   */
  emojiDensity: number;

  /**
   * Suggested "voice" for copy components.
   */
  voice: 'matter-of-fact' | 'encouraging' | 'soothing' | 'alert';
}

export type type_ToneProfile = ToneProfile;

/**
 * Emotional source for context snapshots.
 */
export type EmotionSource =
  | 'voice'
  | 'text'
  | 'agent'
  | 'system'
  | 'offline'
  | 'import'
  | (string & {});

/**
 * Numeric emotional context for resonance calculations.
 */
export interface EmotionalContext {
  calm?: number;   // 0–1
  focus?: number;  // 0–1
  energy?: number; // 0–1
  safety?: number; // 0–1
  [key: string]: unknown;
}

/**
 * Core "vector + context" bundle.
 */
export type EmotionalVector = ResonanceVector;

export interface EmotionalSnapshot {
  vector: EmotionalVector;
  context?: EmotionalContext;
  createdAt: number;
}

/**
 * Lightweight, serialisable event used for logging and Wake Seal style traces.
 */
export interface EmotionalEvent {
  id: string;
  state: EmotionalState;
  source: EmotionSource;
  createdAt: number; // epoch ms
  metadata?: Record<string, unknown>;
}

/**
 * Canonical Itinerary structure from lib/services/itineraryService.ts,
 * mirrored here for cross-module typing.
 */
export interface Itinerary {
  id: string;
  title: string;
  description?: string;
  days: Array<{
    date: string;
    activities: Array<{
      id: string;
      title: string;
      description?: string;
      startTime?: string;
      endTime?: string;
      location?: string;
      emotionalRating?: number;
      notes?: string;
    }>;
  }>;
  emotionalRating: number;
  metadata?: Record<string, unknown>;
}

/**
 * Journey request payload used by Ms Trav-Elle / Oracle planning flows.
 */
export interface JourneyRequest {
  origin: string;
  destination: string;
  dates: {
    start: Date;
    end?: Date;
  };
  travellers: number;
  cabinClass?: 'economy' | 'premium' | 'business' | 'first';
  budgetCurrency?: string;
  maxBudget?: number;
  emotionalState?: EmotionalState;
}

/**
 * Simple Oracle runtime state used by hooks/agents/useOracle.ts
 * and related orchestration.
 */
export interface OracleState {
  id: string;
  isActive: boolean;
  lastResonance?: number;
  lastUpdated?: number;
  lastEmotion?: EmotionalState;
}

/**
 * Configuration for CMatrix-style overlays (resonance stabilisers).
 */
export interface CmatrixConfig {
  id: string;
  isActive: boolean;
  /**
   * Minimum time between activations in ms.
   */
  cooldownMs?: number;
  /**
   * Maximum allowed drift in resonance before re-activating.
   */
  maxResonanceDrift?: number;
  /**
   * Optional tags to help logging / routing.
   */
  tags?: string[];
}

export interface EmotionalProfile {
  baselineResonance: number;
  stressTriggers: string[];
  supportPreferences: string[];
}

/**
 * Numeric resonance scalar (0–1) used widely in forum/auth.
 */
export type Resonance = number;

/**
 * Location-level resonance used by lib/geo.ts.
 */
export interface LocationResonance {
  mood: number;    // 0–1
  energy: number;  // 0–1
  safety: number;  // 0–1
  timestamp?: number;
  source?: string;
}

/**
 * Soulprint context mirror of utils/soulprintId.ts.
 */
export interface SoulprintContext {
  userId?: string | null;
  sessionId?: string | null;
  ipHash?: string | null;
  userAgent?: string | null;
  [key: string]: unknown;
}

/**
 * State machine transition used by emotionalValidator and
 * higher-level emotional routing.
 */
export interface StateTransition {
  from: EmotionState;
  to: EmotionState;
  resonanceShift: {
    delta: number; // numeric magnitude of shift
    [key: string]: unknown;
  };
  [key: string]: unknown;
}

/**
 * Configuration object mapping emotional states to tone adjustments.
 * Mirrors utils/toneAdjuster.ts structurally.
 */
export interface EmotionalConfig {
  toneAdjustments: Record<
    EmotionState,
    {
      pace: number;
      warmth: number;
      complexity: number;
      intensity: number;
    }
  >;
}

/**
 * Price prediction result used by deals / prediction hooks.
 * This remains deliberately minimal and serialisable.
 */
export interface PricePrediction {
  predictedPrice: number;
  currency: string;
  confidence: number; // 0–1
  confidenceBand?: [number, number];
  historicalTrend?: number[];
  timestamp: number;
}

/**
 * Legacy alias preserved for older imports that referenced a generic `type`.
 * Mapped to the primary EmotionalState type instead of `any`.
 */
export type type = EmotionalState;

/**
 * Default export kept as a simple descriptor object so that
 * `import emotional from '@/types/emotional'` continues to
 * work without stubs.
 */
export const EmotionalModel = {
  isCalm(state: EmotionalState): boolean {
    const s = String(state).toLowerCase();
    return s.includes('calm') || s.includes('relaxed');
  },
  isDistressed(state: EmotionalState): boolean {
    const s = String(state).toLowerCase();
    return (
      s.includes('distress') ||
      s.includes('panic') ||
      s.includes('overload') ||
      s.includes('overwhelmed')
    );
  },
};

export default EmotionalModel;
