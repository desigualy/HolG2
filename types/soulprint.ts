// types/soulprint.ts
//
// Soulprint / resonance / cognitive-metrics domain types.
//
// This file is the canonical runtime companion to types/soulprint.d.ts
// and is used by:
// - lib/soulprint/soulprintService.ts
// - lib/soulprint/soulprintValidator.ts
// - lib/voice/whisper.ts
// - context/SoulprintContext.tsx
// - Voice, user, and prediction layers via re-exports
//
// Design notes:
// - No `any`
// - Structural, forward-compatible
// - Only properties actually used by the codebase are fixed;
//   everything else allows extension via index signatures where needed.

import type {
  EmotionalState,
  EmotionalVector,
  ResonanceVector,
} from './emotional';
import type { CognitiveLoadLevel } from './neurodiverse';
import type { NeurodiversityProfile } from './accessibility';
import type { VoiceAnalysis } from './voice';

// ---------------------------------------------------------------------------
// Re-exports for legacy .d.ts files and call-sites
// ---------------------------------------------------------------------------

/**
 * Canonical emotional state alias used by user/voice typings.
 * Re-exported so existing imports from './soulprint' remain valid.
 */
export type { EmotionalState, EmotionalVector, ResonanceVector };

/**
 * Cognitive load level used across neurodiverse utilities.
 * Re-exported for types/user.d.ts and related helpers.
 */
export type { CognitiveLoadLevel };

/**
 * Voice resonance profile used in soulprint records.
 *
 * For now we treat this as synonymous with VoiceAnalysis – it is a
 * rich summary of input, emotion and cognitive state.
 */
export type VoiceResonanceProfile = VoiceAnalysis;

// ---------------------------------------------------------------------------
// Core soulprint domain types
// ---------------------------------------------------------------------------

/**
 * Lightweight marker along a soul’s recovery or drift journey.
 */
export interface RecoveryMarker {
  id: string;
  timestamp: number; // epoch ms
  note?: string;

  /**
   * Optional tag for quick filtering, e.g. "panic_attack_end",
   * "therapy_session", "major_decision".
   */
  tag?: string;

  /**
   * Optional scalar 0–1 for how significant this marker felt.
   */
  significance?: number;
}

/**
 * Cognitive metrics snapshot used by SoulprintContext and related hooks.
 */
export interface CognitiveMetrics {
  /**
   * Overall cognitive load 0–1 (0 = clear, 1 = completely overloaded).
   */
  load: number;

  /**
   * Focus 0–1 (0 = scattered, 1 = deeply focused).
   */
  focus: number;

  /**
   * Relative processing speed (1.0 = baseline).
   */
  processingSpeed: number;

  /**
   * Perceived memory retention 0–1.
   */
  memoryRetention: number;

  /**
   * Decision fatigue 0–1 (0 = fresh, 1 = exhausted).
   */
  decisionFatigue: number;

  /**
   * Local neurodiverse-aware timestamp (epoch ms), aligned with
   * neurodiverseTime() helpers.
   */
  timestamp: number;
}

/**
 * Per-moment resonance snapshot, as captured by useSoulprintContinuity
 * and lib/soulprint/soulprintService.
 */
export interface ResonanceSnapshot {
  /**
   * Neurodiverse-aware timestamp (epoch ms).
   */
  timestamp: number;

  /**
   * Coarse emotional label at capture time.
   */
  emotionalState: EmotionalState | (string & {});

  /**
    * 0–1 resonance “strength” in the current moment.
    */
  resonanceLevel: number;

  /**
   * 0–100 cognitive load score used by drift detection.
   */
  cognitiveLoad: number;

  /**
   * 0–1 stability estimate (1 = very stable, 0 = totally unstable).
   */
  stability: number;

  /**
   * Optional raw resonance vector for more advanced analysis.
   */
  resonanceVector?: ResonanceVector;

  /**
   * Optional free-text note for debugging / analytics.
   */
  note?: string;
}

/**
 * Parameters passed into drift detection when comparing current state
 * against a stored soulprint.
 */
export interface DriftDetectionParams {
  /**
   * Current emotional state label.
   */
  emotionalState?: EmotionalState | (string & {});

  /**
   * Current cognitive load score (0–100).
   */
  cognitiveLoad?: number;

  /**
   * Optional recent snapshots for higher-fidelity drift analysis.
   */
  recentSnapshots?: ResonanceSnapshot[];

  /**
   * Optional raw resonance vector.
   */
  resonanceVector?: ResonanceVector;
}

/**
 * A single interaction session tracked by the SoulprintContext.
 */
export interface SoulprintSession {
  /** Session identifier (mirrors sessionId on Soulprint). */
  id: string;

  /** Session start time (epoch ms, neurodiverseTime()). */
  startTime: number;

  /** Session end time (0 if still active). */
  endTime: number;

  /** Arbitrary label, e.g. "booking_flow", "profile_edit". */
  sessionType: string;

  /**
   * Emotional trajectory for this session.
   * We keep this intentionally loose for now: the context currently
   * stores rich objects, so we allow any structural payload.
   */
  emotionalTrajectory: unknown[];

  /**
   * Cognitive snapshots recorded over the session.
   */
  cognitiveSnapshots: CognitiveMetrics[];

  /**
   * Optional reason for exit, e.g. "completed", "timed_out".
   */
  exitReason: string;

  /**
   * Session duration in milliseconds (0 until ended).
   */
  duration: number;
}

/**
 * History entry used by lib/soulprint/soulprintValidator.
 */
export interface SoulprintResonanceHistoryEntry {
  timestamp: number; // epoch ms
  /**
   * Coarse resonance label expected by the validator.
   */
  resonanceLevel: 'calm' | 'engaged' | 'stressed' | 'overwhelmed' | (string & {});

  /**
   * Cognitive load value 0–1.
   */
  cognitiveLoad: number;
}

/**
 * Primary soulprint record stored for a user.
 *
 * All properties are optional except `id`; various consumers treat
 * missing fields as “not yet calibrated”.
 */
export interface Soulprint {
  /** Stable soulprint identifier (often a soulprintId token). */
  id: string;

  /** Active session identifier, if any. */
  sessionId?: string;

  /** ISO timestamps for creation / last update (if persisted). */
  createdAt?: string;
  updatedAt?: string;

  // --- Resonance & emotion -----------------------------------------------

  /**
   * Long-term emotional vector baseline.
   */
  emotionalVector?: EmotionalVector;

  /**
   * Rolling trail of resonance vectors.
   */
  resonanceTrail?: EmotionalVector[];

  /**
   * Aggregated resonance pattern counts per emotional label.
   */
  resonancePatterns?: Record<string, number>;

  /**
   * History entries used by SoulprintValidator.
   */
  resonanceHistory?: SoulprintResonanceHistoryEntry[];

  /**
   * Baseline emotional label for drift comparison.
   */
  emotionalBaseline?:
    | 'calm'
    | 'engaged'
    | 'stressed'
    | 'overwhelmed'
    | (string & {});

  /**
   * Recent resonance snapshots (kept to last ~100 in practice).
   */
  snapshots?: ResonanceSnapshot[];

  // --- Stability & drift --------------------------------------------------

  /**
   * Overall stability 0–1 (1 = very stable).
   */
  stability?: number;

  /**
   * Latest computed drift score 0–1 (higher = more drift).
   */
  driftScore?: number;

  /**
   * Optional continuity score 0–1 (perceived continuity over time).
   */
  continuityScore?: number;

  // --- Cognitive & preferences -------------------------------------------

  /**
   * Coarse cognitive load level for the user.
   */
  cognitiveLoad?: CognitiveLoadLevel;

  /**
   * Latest cognitive metrics snapshot.
   */
  cognitiveMetrics?: CognitiveMetrics;

  /**
   * Neurodiversity preferences bound to this soulprint.
   */
  neuroPreferences?: NeurodiversityProfile;

  /**
   * Voice resonance / analysis profile tied to this soulprint.
   */
  voiceProfile?: VoiceResonanceProfile;

  // --- Recovery & oracle integration --------------------------------------

  /**
   * Markers along the recovery or drift journey.
   */
  recoveryMarkers?: RecoveryMarker[];

  /**
   * Optional oracle signature or checksum used for validation.
   */
  oracleSignature?: string;

  /**
   * Catch-all extension bag for future evolution.
   */
  [key: string]: unknown;
}

/**
 * Minimal soulprint-aware state shape used by lib/voice/whisper
 * and other high-level consumers. This is intentionally small:
 * it is for “how is the soul doing right now?” queries, not storage.
 */
export interface SoulprintState {
  id: string;
  /**
   * Latest coarse emotional state.
   */
  currentEmotion?: EmotionalState | (string & {});
  /**
   * Current drift score 0–1 if known.
   */
  driftScore?: number;
  /**
   * Current stability 0–1 if known.
   */
  stability?: number;
  /**
   * Optional raw resonance vector.
   */
  resonanceVector?: ResonanceVector;
}
