'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useVoiceContext } from '@/context/VoiceContext';

export interface UseVoiceRecognitionResult {
  isVoiceAvailable: boolean;
  isListening: boolean;
  toggleListening: () => void;
  /**
   * Live transcript as provided by the global VoiceContext.
   */
  transcript: string;
  /**
   * Snapshot captured when listening stops. This is what consumers
   * usually append into a text area once the user finishes speaking.
   */
  finalTranscript: string;
  /**
   * Clears the local finalTranscript snapshot. This does not modify
   * the global transcript in VoiceContext.
   */
  resetTranscript: () => void;
}

const hasBrowserSpeech = (): boolean => {
  if (typeof window === 'undefined') return false;
  const w = window as any;
  return (
    !!w.SpeechRecognition ||
    !!w.webkitSpeechRecognition ||
    !!w.mozSpeechRecognition ||
    !!w.msSpeechRecognition
  );
};

/**
 * Thin hook wrapper around the VoiceContext that exposes a simple
 * recognition-oriented surface for UI components.
 *
 * The actual speech-to-text engine is owned elsewhere (VoiceProvider /
 * VoiceRecognition overlay). This hook focuses on wiring that global
 * state into a shape that chat inputs and controls can use safely.
 */
export const useVoiceRecognition = (): UseVoiceRecognitionResult => {
  const ctx = useVoiceContext();

  const { isListening, transcript, toggleListening } = ctx;

  const [finalTranscript, setFinalTranscript] = useState('');

  const isVoiceAvailable = useMemo(() => hasBrowserSpeech(), []);

  // When listening stops and we have some transcript, capture a snapshot
  useEffect(() => {
    if (!isListening && transcript) {
      setFinalTranscript(transcript.trim());
    }
  }, [isListening, transcript]);

  const resetTranscript = useCallback(() => {
    setFinalTranscript('');
  }, []);

  return {
    isVoiceAvailable,
    isListening,
    toggleListening,
    transcript,
    finalTranscript,
    resetTranscript,
  };
};

export default useVoiceRecognition;
