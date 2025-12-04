// types/neurodiverse.ts
//
// Higher-level neurodiversity model types.
// These build on the visual/accessibility settings and extend into
// cognitive load, focus sessions, and adaptation plans.

import type {
  NeurodiversityProfile,
  AccessibilitySettings,
  AccessibilitySnapshot,
} from './accessibility';

export type CognitiveLoadLevel = 'low' | 'medium' | 'high' | 'overwhelmed';

export type FocusMode =
  | 'normal'
  | 'deep_focus'
  | 'light_focus'
  | 'recovery';

export type StimulusType =
  | 'visual'
  | 'auditory'
  | 'textual'
  | 'interaction'
  | 'notification';

export interface CognitiveSignal {
  id: string;
  createdAt: string; // ISO
  source:
    | 'ui'
    | 'voice'
    | 'typing'
    | 'navigation'
    | 'agent'
    | 'system'
    | (string & {});
  /**
   * 0–1: 0 = no load, 1 = very intense.
   */
  load: number;
  stimulus?: StimulusType;
  tags?: string[];
  notes?: string;
}

/**
 * Aggregated runtime view of the user’s cognitive state.
 */
export interface CognitiveLoadState {
  level: CognitiveLoadLevel;
  /**
   * 0–1 numeric signal compatible with Heal/emotional layers.
   */
  score: number;
  lastUpdated: string; // ISO
  recentSignals: CognitiveSignal[];
  /**
   * Whether the UI should actively throttle complexity.
   */
  shouldReduceComplexity: boolean;
  /**
   * Whether audio/voice support should be recommended.
   */
  shouldOfferAudioSupport: boolean;
}

/**
 * A specific suggestion or change to reduce cognitive load.
 */
export interface NeurodiverseAdjustment {
  id: string;
  createdAt: string; // ISO
  /**
   * Human-readable description for UI.
   */
  label: string;
  /**
   * Structured payload that the UI can interpret.
   */
  action:
    | 'increase_text_size'
    | 'enable_dyslexia_font'
    | 'reduce_motion'
    | 'simplify_layout'
    | 'enable_audio'
    | 'hide_non_essential_panels'
    | 'introduce_step_by_step'
    | (string & {});
  /**
   * 0–1 importance indicator.
   */
  importance: number;
  /**
   * Optional target setting value (e.g. "large" text).
   */
  targetValue?: unknown;
}

/**
 * Plan of adjustments proposed/applied for a given session.
 */
export interface NeurodiverseAdjustmentPlan {
  id: string;
  profileId?: string;
  createdAt: string; // ISO
  generatedBy: 'cognitive_reducer' | 'user_choice' | 'agent' | string;
  adjustments: NeurodiverseAdjustment[];
  /**
   * Whether the plan has been fully applied to the UI.
   */
  isApplied: boolean;
  appliedAt?: string; // ISO
}

/**
 * A single focus session (e.g. while building an itinerary).
 */
export interface FocusSession {
  id: string;
  startedAt: string; // ISO
  endedAt?: string;  // ISO
  mode: FocusMode;
  /**
   * Route, feature or task being worked on.
   */
  context: string;
  /**
   * Snapshots of cognitive load over time.
   */
  loadSnapshots: Array<{
    at: string;   // ISO
    level: CognitiveLoadLevel;
    score: number;
  }>;
}

/**
 * Composite snapshot used by CognitiveLoadReducer and related components.
 */
export interface NeurodiverseSnapshot {
  profile: NeurodiversityProfile;
  accessibility: AccessibilitySettings;
  accessibilitySnapshot?: AccessibilitySnapshot;
  cognitiveLoad: CognitiveLoadState;
  activeFocusSession?: FocusSession;
  currentAdjustmentPlan?: NeurodiverseAdjustmentPlan;
}

/**
 * Legacy aliases for convenience in older imports.
 */
export type type_NeurodiversityProfile = NeurodiversityProfile;
export type type_CognitiveLoadState = CognitiveLoadState;
export type type_FocusSession = FocusSession;
