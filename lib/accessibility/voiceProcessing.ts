// lib/accessibility/voiceProcessing.ts
'use client';

import handleErrorGracefully from '@/utils/emotionalTruncate';

// Local type definitions – aligned with actual usage in this module
export type EmotionalState = {
  resonance?: number;
  cognitiveLoad?: number;
};

export type VoiceProcessingConfig = {
  recognitionLang: string;
  minConfidence: number;
  maxAlternatives: number;
  continuous: boolean;
  interimResults: boolean;
  timeout: number;
  feedbackSounds: boolean;
  verbalFeedback: boolean;
  resonanceThresholds: {
    minForActivation: number;
    minForProcessing: number;
  };
  cognitiveLoadFactors: {
    speedFactor: number;
    timeoutFactor: number;
  };
};

export type VoiceCommand = {
  pattern: string;
  priority?: number;
  action?: (match: RegExpMatchArray, emotionalState: EmotionalState) => void;
};

interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  start?: () => void;
  stop?: () => void;
  abort?: () => void;
  [key: string]: any;
}

type SpeechRecognitionEventLike = {
  resultIndex: number;
  results: {
    [index: number]: {
      0: {
        transcript: string;
        confidence: number;
      };
      length: number;
    };
    length: number;
  };
};

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

/**
 * Emotionally adaptive scalar:
 *  - `base`: starting value
 *  - `state`: emotional state
 *  - `bounds`: min/max allowed
 */
const getEmotionallyAdaptiveValue = (
  base: number,
  state: EmotionalState,
  bounds: { min: number; max: number }
): number => {
  const resonance = clamp(state.resonance ?? 0.8, 0, 1);
  const cognitiveLoad = clamp(state.cognitiveLoad ?? 0.2, 0, 1);

  // Higher cognitive load → slower / more forgiving behaviour
  const loadAdjustment = (0.5 - cognitiveLoad) * 0.3;
  // Lower resonance → more cautious, slight adjustment
  const resonanceAdjustment = (resonance - 0.5) * 0.2;

  const value = base + loadAdjustment + resonanceAdjustment;
  return clamp(value, bounds.min, bounds.max);
};

// -----------------------------------------------------------------------------
// Local adapter for emotionalTruncate's default export
// Root cause: emotionalTruncate expects (message: string, options: EmotionalTruncateOptions).
// We keep our 2-string API and adapt to that shape here.
// -----------------------------------------------------------------------------
const reportError = (message: string, context: string): void => {
  try {
    // We don't know the exact EmotionalTruncateOptions shape here,
    // so we at least supply a context field and cast.
    handleErrorGracefully(message, { context } as any);
  } catch {
    // Last-resort logging so errors don't silently disappear
    if (typeof console !== 'undefined') {
      // eslint-disable-next-line no-console
      console.error(`[${context}] ${message}`);
    }
  }
};

// Default voice processing configuration
const DEFAULT_CONFIG: VoiceProcessingConfig = {
  recognitionLang: 'en-US',
  minConfidence: 0.7,
  maxAlternatives: 3,
  continuous: false,
  interimResults: true,
  timeout: 10000,
  feedbackSounds: true,
  verbalFeedback: false,
  resonanceThresholds: {
    minForActivation: 0.4,
    minForProcessing: 0.3,
  },
  cognitiveLoadFactors: {
    speedFactor: 1.0,
    timeoutFactor: 1.0,
  },
};

// Voice command registry
const VOICE_COMMANDS: VoiceCommand[] = [];

/**
 * Adapts voice processing configuration based on emotional state
 */
const emotionallyAdaptConfig = (
  config: VoiceProcessingConfig,
  emotionalState: EmotionalState
): VoiceProcessingConfig => {
  const cognitiveLoad = clamp(emotionalState.cognitiveLoad ?? 0.2, 0, 1);

  // Higher cognitive load = slower speech processing & longer timeout
  const speedFactor = 1.0 - cognitiveLoad * 0.3;
  const timeoutFactor = 1.0 + cognitiveLoad * 0.5;

  return {
    ...config,
    minConfidence: getEmotionallyAdaptiveValue(
      config.minConfidence,
      emotionalState,
      { min: 0.5, max: 0.9 }
    ),
    timeout: Math.round(config.timeout * timeoutFactor),
    cognitiveLoadFactors: {
      speedFactor,
      timeoutFactor,
    },
  };
};

/**
 * Initializes and returns a speech recognition instance
 * with emotionally adaptive configuration
 */
export const initSpeechRecognition = (
  config: Partial<VoiceProcessingConfig> = {},
  emotionalState: EmotionalState = { resonance: 0.8, cognitiveLoad: 0.2 }
): SpeechRecognitionLike | null => {
  if (typeof window === 'undefined') {
    return null;
  }

  // Merge with defaults and apply emotional adaptation
  const fullConfig: VoiceProcessingConfig = {
    ...DEFAULT_CONFIG,
    ...config,
    resonanceThresholds: {
      ...DEFAULT_CONFIG.resonanceThresholds,
      ...(config.resonanceThresholds ?? {}),
    },
    cognitiveLoadFactors: {
      ...DEFAULT_CONFIG.cognitiveLoadFactors,
      ...(config.cognitiveLoadFactors ?? {}),
    },
  };

  const adaptedConfig = emotionallyAdaptConfig(fullConfig, emotionalState);

  // Browser feature detection
  const SpeechRecognitionCtor =
    (window as any).SpeechRecognition ||
    (window as any).webkitSpeechRecognition;

  if (!SpeechRecognitionCtor) {
    reportError(
      'Speech recognition not supported in this browser',
      'voiceProcessing:initSpeechRecognition:unsupported'
    );
    return null;
  }

  try {
    const recognition: SpeechRecognitionLike = new SpeechRecognitionCtor();

    // Apply adapted configuration
    recognition.lang = adaptedConfig.recognitionLang;
    recognition.continuous = adaptedConfig.continuous;
    recognition.interimResults = adaptedConfig.interimResults;
    recognition.maxAlternatives = adaptedConfig.maxAlternatives;

    // Set timeout if supported
    if ('timeout' in recognition) {
      (recognition as any).timeout = adaptedConfig.timeout;
    }

    return recognition;
  } catch (_error) {
    reportError(
      'Failed to initialize speech recognition',
      'voiceProcessing:initSpeechRecognition:failure'
    );
    return null;
  }
};

/**
 * Registers a voice command for processing
 */
export const registerVoiceCommand = (command: VoiceCommand): void => {
  if (!VOICE_COMMANDS.some((cmd) => cmd.pattern === command.pattern)) {
    VOICE_COMMANDS.push(command);
    VOICE_COMMANDS.sort((a, b) => (b.priority || 0) - (a.priority || 0));
  }
};

/**
 * Processes speech recognition results against registered commands
 */
export const processVoiceResult = (
  event: SpeechRecognitionEventLike,
  config: VoiceProcessingConfig,
  emotionalState: EmotionalState
): { command: VoiceCommand | null; transcript: string; confidence: number } => {
  let bestMatch: VoiceCommand | null = null;
  let bestConfidence = 0;
  let bestTranscript = '';

  for (let i = event.resultIndex; i < event.results.length; i++) {
    const result = event.results[i];
    const alt = result[0];

    if (!alt) continue;

    const transcript = alt.transcript.trim();
    const confidence = alt.confidence;

    if (confidence < config.minConfidence) continue;

    for (const command of VOICE_COMMANDS) {
      const match = transcript.match(new RegExp(command.pattern, 'i'));
      if (match && confidence > bestConfidence) {
        bestMatch = command;
        bestConfidence = confidence;
        bestTranscript = transcript;

        if (!config.continuous && command.action) {
          command.action(match, emotionalState);
        }
      }
    }
  }

  return {
    command: bestMatch,
    transcript: bestTranscript,
    confidence: bestConfidence,
  };
};

/**
 * Provides audio feedback for voice interactions
 */
export const provideVoiceFeedback = (
  type: 'start' | 'stop' | 'success' | 'error',
  config: VoiceProcessingConfig
): void => {
  if (!config.feedbackSounds || typeof window === 'undefined') return;

  try {
    const AudioCtx =
      (window as any).AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) return;

    const audioContext = new AudioCtx();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    switch (type) {
      case 'start':
        oscillator.type = 'sine';
        oscillator.frequency.value = 440; // A4
        gainNode.gain.value = 0.3;
        oscillator.start();
        setTimeout(() => oscillator.stop(), 150);
        break;
      case 'stop':
        oscillator.type = 'sine';
        oscillator.frequency.value = 330; // E4
        gainNode.gain.value = 0.3;
        oscillator.start();
        setTimeout(() => oscillator.stop(), 150);
        break;
      case 'success':
        oscillator.type = 'triangle';
        oscillator.frequency.setValueAtTime(
          523.25,
          audioContext.currentTime
        ); // C5
        oscillator.frequency.setValueAtTime(
          659.25,
          audioContext.currentTime + 0.1
        ); // E5
        gainNode.gain.value = 0.2;
        oscillator.start();
        setTimeout(() => oscillator.stop(), 300);
        break;
      case 'error':
        oscillator.type = 'square';
        oscillator.frequency.setValueAtTime(
          349.23,
          audioContext.currentTime
        ); // F4
        oscillator.frequency.setValueAtTime(
          277.18,
          audioContext.currentTime + 0.1
        ); // C#4
        gainNode.gain.value = 0.1;
        oscillator.start();
        setTimeout(() => oscillator.stop(), 400);
        break;
    }
  } catch (_error) {
    reportError(
      'Could not provide audio feedback',
      'voiceProcessing:provideVoiceFeedback'
    );
  }
};

/**
 * Provides verbal feedback through speech synthesis
 */
export const provideVerbalFeedback = (
  message: string,
  emotionalState: EmotionalState
): void => {
  if (typeof window === 'undefined' || !window.speechSynthesis) return;

  try {
    const utterance = new SpeechSynthesisUtterance(message);

    // Adapt speech to emotional state
    utterance.rate = getEmotionallyAdaptiveValue(1.0, emotionalState, {
      min: 0.8,
      max: 1.2,
    });
    utterance.pitch = getEmotionallyAdaptiveValue(1.0, emotionalState, {
      min: 0.9,
      max: 1.1,
    });
    utterance.volume = clamp((emotionalState.resonance ?? 0.8) + 0.2, 0, 1);

    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
  } catch (_error) {
    reportError(
      'Could not provide verbal feedback',
      'voiceProcessing:provideVerbalFeedback'
    );
  }
};

/**
 * Checks if voice processing is supported in the current environment
 */
export const isVoiceProcessingSupported = (): boolean => {
  if (typeof window === 'undefined') return false;

  return !!(
    (window as any).SpeechRecognition ||
    (window as any).webkitSpeechRecognition
  );
};

/**
 * Emotionally adaptive voice command processing
 */
export const processAdaptiveVoiceCommand = (
  transcript: string,
  emotionalState: EmotionalState
): boolean => {
  for (const command of VOICE_COMMANDS) {
    const match = transcript.match(new RegExp(command.pattern, 'i'));
    if (match) {
      try {
        if (command.action) {
          command.action(match, emotionalState);
        }
        return true;
      } catch (_error) {
        reportError(
          `Failed to execute voice command: ${command.pattern}`,
          'voiceProcessing:processAdaptiveVoiceCommand'
        );
      }
    }
  }
  return false;
};

/**
 * Resets the voice command registry
 */
export const resetVoiceCommands = (): void => {
  VOICE_COMMANDS.length = 0;
};

/**
 * Emotionally adaptive transcript cleaning
 */
export const cleanTranscript = (
  transcript: string,
  emotionalState: EmotionalState
): string => {
  const cognitiveLoad = clamp(emotionalState.cognitiveLoad ?? 0.2, 0, 1);
  const aggression = 1 + cognitiveLoad * 2;

  let cleaned = transcript;

  // Remove filler words
  const fillers = ['um', 'uh', 'ah', 'like', 'you know', 'actually', 'basically'];
  fillers.forEach((filler) => {
    const regex = new RegExp(`\\b${filler}\\b`, 'gi');
    cleaned = cleaned.replace(regex, '');
  });

  // Remove repeated words
  cleaned = cleaned.replace(/\b(\w+)\s+\1\b/gi, '$1');

  // Trim extra spaces
  cleaned = cleaned.replace(/\s{2,}/g, ' ').trim();

  // Shorten long pauses more aggressively under high load
  if (aggression > 2) {
    cleaned = cleaned.replace(/\.{3,}/g, '..');
  }

  return cleaned;
};
