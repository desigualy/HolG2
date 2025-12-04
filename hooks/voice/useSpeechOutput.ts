// hooks/voice/useSpeechOutput.ts
'use client';

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useEmotionalResonanceContext } from '@/context/EmotionalResonanceContext';

/**
 * Options for spoken output.
 */
export interface SpeakOptions {
  /**
   * If true, any current utterance will be cancelled before speaking.
   */
  interrupt?: boolean;
  /**
   * Override the default rate (0.1–10, browser-dependent).
   */
  rate?: number;
  /**
   * Override the default pitch (0–2).
   */
  pitch?: number;
  /**
   * Override the default volume (0–1).
   */
  volume?: number;
}

/**
 * API returned by the hook.
 */
export interface SpeechOutputApi {
  /**
   * True when running in a browser that supports speech synthesis.
   */
  isSupported: boolean;
  /**
   * True while any utterance is currently speaking.
   */
  isSpeaking: boolean;
  /**
   * Last error message, if any.
   */
  lastError: string | null;
  /**
   * Speak a string out loud with optional tuning.
   */
  speakCalmly: (text: string, options?: SpeakOptions) => void;
  /**
   * Pause the current utterance, if any.
   */
  pauseSpeech: () => void;
  /**
   * Resume a paused utterance, if any.
   */
  resumeSpeech: () => void;
  /**
   * Cancel the current utterance, if any.
   */
  cancelSpeech: () => void;
}

interface InternalState {
  isSpeaking: boolean;
  lastError: string | null;
}

const clamp = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value));

export const useSpeechOutput = (): SpeechOutputApi => {
  const { resonanceLevel } = useEmotionalResonanceContext();

  const [state, setState] = useState<InternalState>({
    isSpeaking: false,
    lastError: null,
  });

  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  const isSupported = useMemo(
    () =>
      typeof window !== 'undefined' &&
      typeof window.speechSynthesis !== 'undefined',
    [],
  );

  const cancelSpeech = useCallback(() => {
    if (!isSupported) return;
    try {
      window.speechSynthesis.cancel();
      utteranceRef.current = null;
      setState((prev) => ({ ...prev, isSpeaking: false }));
    } catch {
      // ignore
    }
  }, [isSupported]);

  const pauseSpeech = useCallback(() => {
    if (!isSupported) return;
    try {
      window.speechSynthesis.pause();
    } catch {
      // ignore
    }
  }, [isSupported]);

  const resumeSpeech = useCallback(() => {
    if (!isSupported) return;
    try {
      window.speechSynthesis.resume();
    } catch {
      // ignore
    }
  }, [isSupported]);

  const speakCalmly = useCallback(
    (text: string, options?: SpeakOptions) => {
      if (!isSupported) {
        setState((prev) => ({
          ...prev,
          lastError:
            'Speech output is not supported in this browser or environment.',
        }));
        return;
      }

      const trimmed = text.trim();
      if (!trimmed) return;

      // Optionally interrupt ongoing speech.
      if (options?.interrupt) {
        cancelSpeech();
      }

      try {
        const utterance = new SpeechSynthesisUtterance(trimmed);

        // Shape tone based on resonance + optional overrides.
        const emotionalSoftening = 1 - clamp(resonanceLevel ?? 0.5, 0, 1);

        const baseRate = 1 - emotionalSoftening * 0.2; // slightly slower when stressed
        const basePitch = 1 - emotionalSoftening * 0.1;
        const baseVolume = 0.9 - emotionalSoftening * 0.2;

        utterance.rate = clamp(
          options?.rate ?? baseRate,
          0.5,
          1.4,
        );
        utterance.pitch = clamp(
          options?.pitch ?? basePitch,
          0.7,
          1.3,
        );
        utterance.volume = clamp(
          options?.volume ?? baseVolume,
          0.3,
          1,
        );

        utterance.onstart = () => {
          setState((prev) => ({
            ...prev,
            isSpeaking: true,
            lastError: null,
          }));
        };

        utterance.onerror = (event) => {
          const message =
            (event as any)?.error ??
            'Unknown error while speaking text.';
          setState((prev) => ({
            ...prev,
            isSpeaking: false,
            lastError: String(message),
          }));
          utteranceRef.current = null;
        };

        utterance.onend = () => {
          setState((prev) => ({
            ...prev,
            isSpeaking: false,
          }));
          utteranceRef.current = null;
        };

        utteranceRef.current = utterance;
        window.speechSynthesis.speak(utterance);
      } catch (err) {
        setState((prev) => ({
          ...prev,
          isSpeaking: false,
          lastError:
            err instanceof Error
              ? err.message
              : 'Failed to queue speech output.',
        }));
      }
    },
    [cancelSpeech, isSupported, resonanceLevel],
  );

  // If the page is hidden or unmounted, cancel any ongoing speech.
  useEffect(() => {
    if (!isSupported) return;

    const handleVisibilityChange = () => {
      if (document.hidden) {
        try {
          window.speechSynthesis.cancel();
        } catch {
          // ignore
        }
      }
    };

    document.addEventListener(
      'visibilitychange',
      handleVisibilityChange,
    );

    return () => {
      document.removeEventListener(
        'visibilitychange',
        handleVisibilityChange,
      );
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    };
  }, [isSupported]);

  return useMemo(
    () => ({
      isSupported,
      isSpeaking: state.isSpeaking,
      lastError: state.lastError,
      speakCalmly,
      pauseSpeech,
      resumeSpeech,
      cancelSpeech,
    }),
    [
      isSupported,
      state.isSpeaking,
      state.lastError,
      speakCalmly,
      pauseSpeech,
      resumeSpeech,
      cancelSpeech,
    ],
  );
};

export default useSpeechOutput;
