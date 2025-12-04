// types/voice.ts
// Canonical voice, tone, and neurodiversity type definitions
// for speech input, Whisper-style ASR, TTS, and tone-aware response
// handling across the app.

import type { EmotionalState, ToneProfile } from './emotional';
import type { ToneContext, ToneAdjustedText } from './tone';
import type { CognitiveLoadState } from './neurodiverse';

/**
 * Low-level audio capture metadata.
 */
export interface VoiceCaptureMeta {
  sampleRate: number;
  channels: number;
  durationMs: number;
  format: 'pcm16' | 'wav' | 'ogg' | 'webm' | string;
  /**
   * Approximate input device name, if known.
   */
  deviceLabel?: string;
}

/**
 * Raw voice input captured from the microphone.
 */
export interface VoiceInput {
  id: string;
  createdAt: number; // epoch ms
  /**
   * Optional temporary URI (e.g. Blob URL in browser).
   */
  sourceUrl?: string;
  /**
   * Capture metadata.
   */
  meta: VoiceCaptureMeta;
}

/**
 * Result of running ASR (speech-to-text) on a VoiceInput.
 */
export interface SpeechRecognitionResult {
  inputId: string;
  transcript: string;
  /**
   * 0–1 confidence score for the transcript.
   */
  confidence: number;
  /**
   * Optional language code (BCP-47), e.g. "en-GB".
   */
  language?: string;
  /**
   * Whether the recognition was partial (interim) or final.
   */
  isFinal: boolean;
}

/**
 * High-level command extracted from recognised speech.
 */
export interface VoiceCommand {
  /**
   * Command name, e.g. "open_trip", "search", "go_back".
   */
  name: string;
  /**
   * Additional structured arguments parsed from the transcript.
   */
  args?: Record<string, unknown>;
}

/**
 * Voice analysis combining transcript, emotional state, and context.
 */
export interface VoiceAnalysis {
  input: VoiceInput;
  recognition: SpeechRecognitionResult;
  emotion?: EmotionalState;
  cognitiveLoad?: CognitiveLoadState;
  /**
   * Optional parsed command.
   */
  command?: VoiceCommand;
}

/**
 * Profile for shaping speech output (TTS) to the user.
 * This is used by the speech adapter and any TTS engine.
 */
export interface SpeechProfile {
  rate: number;             // speaking rate multiplier
  pitch: number;            // pitch multiplier
  volume: number;           // 0–1
  wordComplexity: 'low' | 'medium' | 'high';
  sentenceLength: 'short' | 'medium' | 'long';
}

/** Compatibility alias for older modules. */
export type type_SpeechProfile = SpeechProfile;

/**
 * Tone shaping values for TTS and speech, built on top of ToneProfile.
 */
export interface SpeechToneProfile extends ToneProfile {
  /**
   * Whether to explicitly call out reassurance verbally.
   */
  verbalReassuranceBias?: number; // 0–1
}

/**
 * A piece of text prepared for TTS playback.
 */
export interface VoiceOutput {
  id: string;
  createdAt: number; // epoch ms
  /**
   * Text that will be spoken aloud.
   */
  text: string;
  /**
   * Tone profile used to generate/shape this text.
   */
  toneProfile: SpeechToneProfile;
  /**
   * Optional SSML or engine-specific markup.
   */
  ssml?: string;
}

/**
 * Emotion-aware response that ties together:
 * - resolved tone
 * - text adjustments
 * - TTS output payload
 */
export interface EmotionAwareResponse {
  toneContext: ToneContext;
  toneAdjusted: ToneAdjustedText;
  speechProfile: SpeechProfile;
  output: VoiceOutput;
}

/**
 * Full processing result for one voice interaction:
 * - captured audio
 * - recognition result
 * - analysis (emotion, command)
 * - generated response (if any)
 */
export interface VoiceProcessingResult {
  analysis: VoiceAnalysis;
  response?: EmotionAwareResponse;
}

/**
 * Legacy / compatibility aliases maintained for existing imports.
 */
export type type_SpeechProfileLegacy = SpeechProfile;
export type type_VoiceInput = VoiceInput;
export type type_VoiceOutput = VoiceOutput;
export type type_EmotionAwareResponse = EmotionAwareResponse;
export type type_VoiceProcessingResult = VoiceProcessingResult;
