// types/soulprint.d.ts

import type {
  EmotionalVector,
  CognitiveLoadLevel,
  ResonanceState,
} from './emotional.d';

/**
 * Points along the soul’s recovery journey.
 */
export interface RecoveryMarker {
  id: string;
  timestamp: number; // epoch ms
  note?: string;
  /**
   * Optional resonance snapshot at this point.
   */
  resonanceSnapshot?: ResonanceState;
}

/**
 * Neurodiversity profile – used to adapt UX and pacing.
 */
export interface NeurodiversityProfile {
  processingMode: 'sequential' | 'parallel';
  sensitivity: {
    visual: number;   // 0–1
    auditory: number; // 0–1
    tactile: number;  // 0–1
    social: number;   // 0–1
  };
  interactionRules: {
    prefersSummary: boolean;
    prefersConcreteExamples: boolean;
    avoidFlashyUI: boolean;
    allowInterruptions: boolean;
  };
}

/**
 * Voice resonance profile for He@l / Oracle / Ch@.
 */
export interface VoiceResonanceProfile {
  preferredTone: 'neutral' | 'warm' | 'playful' | 'formal';
  speechRate: number;      // 0.5–2
  prosodyRange: number;    // 0–1
  warmthPreference: number;// 0–1
}

/**
 * Core soulprint representation.
 *
 * NOTE:
 *  - `continuityScore` and `emotionalBaseline` are intentionally present
 *    to support Oracle’s drift correction logic.
 */
export interface Soulprint {
  id: string;
  sessionId?: string;

  lastResonanceUpdate: number; // epoch ms
  emotionalVector: EmotionalVector;
  resonanceTrail: EmotionalVector[];

  cognitiveLoad: CognitiveLoadLevel;

  /**
   * 0–1 measure of how continuous this soulprint feels over time.
   * 0 = totally fragmented, 1 = strong continuity.
   */
  continuityScore?: number;

  /**
   * Long-term emotional baseline, used by Oracle to detect drift.
   */
  emotionalBaseline?: {
    valence: number;
    arousal: number;
  };

  recoveryMarkers: RecoveryMarker[];

  neuroPreferences: NeurodiversityProfile;
  voiceProfile: VoiceResonanceProfile;

  oracleSignature?: string;
}
