// types/voice.d.ts

/**
 * Voice-First Core Architecture - Pantheon's Auditory Protection System
 * Hardened with emotional resonance and cognitive load management
 */

import { EmotionalState, EmotionalVector } from './soulprint';
import { CognitiveLoadLevel } from './user';

// Voice interaction modes
export type VoiceMode = 
  | "ACTIVE_LISTENING"
  | "PROCESSING"
  | "RESPONDING"
  | "CALM_PAUSE"
  | "SAFEGUARD_ACTIVE"
  | "FALLBACK_TEXT";

// Voice resonance profile
export type VoiceResonanceProfile = {
  basePitch: number; // Hz (85-255Hz human range)
  pitchRange: [number, number]; // Min/max Hz
  speechRate: number; // Words per minute (60-200)
  pauseFrequency: number; // Pauses per minute
  pauseDuration: number; // Milliseconds
  warmthFactor: number; // 0.0 (neutral) - 1.0 (warm)
  clarityBoost: number; // 0.0 (normal) - 1.0 (enhanced)
};

// Emotional tone mapping
export type EmotionalToneMapping = Record<EmotionalState, VoiceToneProfile>;

export interface VoiceToneProfile {
  pitchVariance: number; // 0.0 (flat) - 1.0 (expressive)
  speechRateMod: number; // -0.5 (slower) to +0.5 (faster)
  pauseMod: number; // -0.5 (shorter pauses) to +0.5 (longer)
  warmthMod: number; // -0.5 (colder) to +0.5 (warmer)
  emphasisPattern: "gentle" | "moderate" | "strong";
}

// Voice session state
export interface VoiceSession {
  /** Quantum-secured session ID */
  id: `voice_${string}`;
  
  /** Current interaction mode */
  mode: VoiceMode;
  
  /** Emotional state at session start */
  baselineEmotion: EmotionalVector;
  
  /** Current resonance profile */
  resonanceProfile: VoiceResonanceProfile;
  
  /** Emotional tone adjustments */
  toneMapping: EmotionalToneMapping;
  
  /** Neurodiversity adaptations */
  neuroAdaptations: {
    paceScaler: number; // 0.7-1.3
    complexityFilter: "simplified" | "standard" | "detailed";
    phoneticClarity: number; // 0.0 (normal) - 1.0 (enhanced)
    repetitionTolerance: number; // 0-3 repetitions
  };
  
  /** Cognitive load monitoring */
  cognitiveLoad: {
    current: CognitiveLoadLevel;
    maxThreshold: number; // 0.0-1.0
    voiceAdjustments: CognitiveLoadAdjustments;
  };
  
  /** Session continuity */
  continuity: {
    lastPhrase: string;
    contextCarryover: boolean;
    emotionalContinuity: number; // 0.0-1.0
  };
  
  /** Safeguard status */
  safeguards: {
    overloadProtection: boolean;
    emotionalContainment: boolean;
    toneSoftener: boolean;
    lastIntervention: VoiceIntervention | null;
  };
  
  /** Fallback system */
  fallback: {
    textFallbackCount: number;
    lastFallbackTrigger: "emotional" | "technical" | "cognitive" | "timeout";
    missTrivActivation: boolean;
  };
  
  /** Timestamps */
  timestamps: {
    start: Date;
    lastInput: Date;
    lastOutput: Date;
  };
}

// Cognitive load adjustments
export interface CognitiveLoadAdjustments {
  paceReduction: number; // 0.0-0.5
  pauseIncrease: number; // 0.0-0.7
  pitchReduction: number; // 0.0-0.3
  complexity: "high" | "medium" | "low";
}

// Voice intervention types
export type VoiceIntervention = 
  | "PAUSE_INSERTION"
  | "PACE_REDUCTION"
  | "TONAL_SOFTENING"
  | "VOCAL_SIMPLIFICATION"
  | "EMOTIONAL_CONTAINMENT"
  | "FALLBACK_TRIGGER";

// Voice processing parameters
export interface VoiceProcessingParams {
  sampleRate: 8000 | 16000 | 44100; // Hz
  bitDepth: 8 | 16 | 24;
  noiseReduction: number; // 0.0-1.0
  echoCancellation: boolean;
  gainControl: "auto" | "manual";
  emotionalFilter: EmotionalVector;
}

// Voice command structure
export interface VoiceCommand {
  raw: string;
  normalized: string;
  intent: string;
  entities: VoiceEntity[];
  emotionalWeight: number; // 0.0-1.0
  confidence: number; // 0.0-1.0
  requiresResponse: boolean;
  cognitiveLoad: number; // 0.0-1.0
}

export interface VoiceEntity {
  type: "location" | "date" | "preference" | "action" | "modifier";
  value: string;
  source: string; // Original phrase segment
  confidence: number;
}

// Voice response structure
export interface VoiceResponse {
  text: string;
  ssml: string;
  emotionalTone: EmotionalState;
  cognitiveLoad: CognitiveLoadLevel;
  processingTime: number; // ms
  resonanceProfile: Partial<VoiceResonanceProfile>;
  fallbackPrepared: boolean;
}

// Error and fallback types
export interface VoiceError {
  type: "RECOGNITION" | "PROCESSING" | "EMOTIONAL" | "TIMEOUT";
  message: string;
  severity: "low" | "medium" | "high";
  recoveryAction: "RETRY" | "SIMPLIFY" | "FALLBACK_TEXT" | "AGENT_HANDOFF";
  emotionalImpact: EmotionalVector;
}

// Guardian-protected voice session
export type GuardedVoiceSession = VoiceSession & {
  _integrityHash: string;
  _signature: `VOICE_SIGNED_${string}`;
  _protectionStatus: "SECURE" | "VULNERABLE" | "RECOVERING";
};

// Validation functions
export function isValidVoiceMode(mode: string): mode is VoiceMode {
  return [
    "ACTIVE_LISTENING", "PROCESSING", "RESPONDING", 
    "CALM_PAUSE", "SAFEGUARD_ACTIVE", "FALLBACK_TEXT"
  ].includes(mode);
}

export function isPitchValid(pitch: number): boolean {
  return pitch >= 85 && pitch <= 255;
}

export interface ModalityInput {
  modality: 'voice' | 'text';
  content: string;
  confidence: number;
  timestamp: number;
}

export interface FusedInput {
  content: string;
  primaryModality: 'voice' | 'text';
  confidence: number;
  isConfident: boolean;
  timestamp: number;
  resonanceScore: number;
  soulprint: string;
}

// types/voice.d.ts
export interface SpeechRecognitionResult {
  finalTranscript: string;
  interimTranscript: string;
  confidence: number;
}

// Extend global interfaces for Web Speech API
declare global {
  interface Window {
    webkitSpeechRecognition: any;
  }
  
  interface SpeechRecognitionEvent extends Event {
    resultIndex: number;
    results: SpeechRecognitionResultList;
  }
  
  interface SpeechRecognitionResultList {
    length: number;
    item(index: number): SpeechRecognitionResult;
    [index: number]: SpeechRecognitionResult;
  }
  
  interface SpeechRecognitionResult {
    isFinal: boolean;
    length: number;
    item(index: number): SpeechRecognitionAlternative;
    [index: number]: SpeechRecognitionAlternative;
  }
  
  interface SpeechRecognitionAlternative {
    transcript: string;
    confidence: number;
  }
}

// types/voice.d.ts
export interface VoiceProcessingResult {
  intentType: 'search' | 'booking' | 'navigation' | 'support' | 'unknown';
  primaryEntities: string[];
  confidence: number;
  processedText: string;
  suggestedActions: string[];
  emotionalTone: 'positive' | 'neutral' | 'negative' | 'mixed';
  resonanceScore: number;
}