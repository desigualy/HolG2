// types/tone.ts
//
// Tone / copy-shaping domain types.
// These work alongside EmotionalConfig and ToneProfile from types/emotional.ts
// to describe how copy should adapt to the user's emotional state.

import type {
  EmotionalState,
  ToneProfile,
  EmotionalConfig,
} from './emotional';

/**
 * Channel the tone will be applied to.
 */
export type ToneChannel =
  | 'ui_copy'
  | 'agent_reply'
  | 'error_message'
  | 'notification'
  | 'support_reply';

/**
 * Context passed into tone calculation functions.
 */
export interface ToneContext {
  emotion: EmotionalState;
  /**
   * 0–1 resonance scalar; higher means more emotionally intense.
   */
  resonanceLevel?: number;
  /**
   * 0–1 numeric cognitive load; aligns with CognitiveLoadState.score.
   */
  cognitiveLoadScore?: number;
  /**
   * The channel we are writing for.
   */
  channel: ToneChannel;
  /**
   * Optional hint about the feature/route.
   */
  feature?: string;
}

/**
 * Result of merging EmotionalConfig with runtime context
 * to produce a concrete ToneProfile.
 */
export interface ToneResolution {
  emotion: EmotionalState;
  channel: ToneChannel;
  profile: ToneProfile;
  /**
   * Optional machine notes (e.g. "keep responses short").
   */
  notes?: string[];
}

/**
 * Text before and after tone adjustment.
 */
export interface ToneAdjustedText {
  original: string;
  adjusted: string;
  /**
   * Whether the text was actually modified.
   */
  changed: boolean;
  /**
   * The profile that guided the adjustment.
   */
  profile: ToneProfile;
}

/**
 * High-level configuration for the tone engine.
 * Wraps EmotionalConfig + channel-specific overrides.
 */
export interface ToneEngineConfig {
  /**
   * Base emotional tone adjustments (per emotion).
   */
  emotionalConfig: EmotionalConfig;
  /**
   * Optional per-channel multipliers, e.g. make errors more direct.
   */
  channelModifiers?: Partial<Record<ToneChannel, Partial<ToneProfile>>>;
}

/**
 * Minimal API surface for a tone engine implementation.
 * This is purely structural so any actual implementation can conform.
 */
export interface ToneEngine {
  config: ToneEngineConfig;
  /**
   * Resolve the ToneProfile given a runtime context.
   */
  resolveTone(context: ToneContext): ToneResolution;
  /**
   * Adjust a piece of text according to the resolved tone.
   */
  applyTone(context: ToneContext, text: string): ToneAdjustedText;
}
