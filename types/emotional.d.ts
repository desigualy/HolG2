// types/emotional.d.ts

/**
 * Core emotional model for Pantheon / HolidayGo2.
 * This file is purely types – no runtime code.
 */

/**
 * High-level emotional state label.
 * This is a coarse view used for UI and simple routing.
 */
export type EmotionState =
  | 'calm'
  | 'content'
  | 'alert'
  | 'fatigue'
  | 'overload';

/**
 * Resonance “band” – how strongly the system is currently resonating.
 */
export type ResonanceLevel =
  | 'alpha'  // 0–25% resonance (minimal)
  | 'beta'   // 26–50% (moderate)
  | 'gamma'  // 51–75% (strong)
  | 'delta'; // 76–100% (peak)

/**
 * Basic vector used across the system.
 * [valence, arousal, entropy]
 */
export type EmotionalVector = [number, number, number];

/**
 * Cognitive load levels used for accessibility tuning
 * and He@l / Miss Triv interventions.
 */
export type CognitiveLoadLevel =
  | 'calm'
  | 'engaged'
  | 'strained'
  | 'overloaded';

/**
 * Full mood profile snapshot – richer but still scalar.
 */
export interface MoodProfile {
  energy: number;       // 0–100
  positivity: number;   // 0–100
  sociability: number;  // 0–100
  stability: number;    // 0–100 (inverse volatility)
  timestamp: number;    // epoch ms
}

/**
 * Tone profile controls how agents should speak / respond.
 */
export interface ToneProfile {
  warmth: number;        // 0–1
  directness: number;    // 0–1
  playfulness: number;   // 0–1
  authority: number;     // 0–1
}

/**
 * Where the emotional read came from.
 */
export type EmotionSource =
  | 'voice-analysis'
  | 'text-sentiment'
  | 'interaction-patterns'
  | 'biometric-feedback'
  | 'oracle-inference';

/**
 * High-level emotional context – “what is the user’s emotional weather?”
 */
export interface EmotionalContext {
  state: EmotionState;
  resonance: ResonanceLevel;
  mood: MoodProfile;
  tone: ToneProfile;
  lastUpdated: number;   // epoch ms
  source: EmotionSource;
}

/**
 * Canonical numeric resonance state used by Oracle & middleware.
 * This is what Oracle, auth-middleware, and stabilization code expect.
 */
export interface ResonanceState {
  /** -1.0 (very negative) to +1.0 (very positive) */
  valence: number;
  /** 0.0 (flat) to 1.0 (highly activated) */
  arousal: number;
  /** 0.0 (ordered) to 1.0 (chaotic) */
  entropy: number;
  /** 0.0–1.0 measure of drift away from soul baseline */
  soulprintDrift: number;
}

/**
 * Convenience wrapper for anything that wants a full emotional snapshot.
 */
export interface EmotionalSnapshot {
  vector: EmotionalVector;
  context?: EmotionalContext;
  createdAt: number;
}

/**
 * Light-weight interface for anything that can provide emotional context.
 */
export interface EmotionalProviderInfo {
  providerId: string;
  label: string;
  source: EmotionSource;
}
