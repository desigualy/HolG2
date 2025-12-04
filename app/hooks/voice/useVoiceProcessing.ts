'use client';

import { useState, useEffect, useRef } from 'react';

type SpeechRecognition = any;

type VoiceProcessingResult = {
  transcript: string;
  isListening: boolean;
  error: string | null;
  startListening: () => void;
  stopListening: () => void;
  resetTranscript: () => void;
};

/**
 * Basic voice processing hook using the Web Speech API where available.
 * Falls back gracefully when the API is not supported.
 */
export function useVoiceProcessing(): VoiceProcessingResult {
  const [transcript, setTranscript] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const recognitionRef = useRef<SpeechRecognition | null>(null);

  useEffect(() => {
    // Browser-only guard
    if (typeof window === 'undefined') return;

    const SpeechRecognitionImpl =
      (window as any).SpeechRecognition ||
      (window as any).webkitSpeechRecognition;

    if (!SpeechRecognitionImpl) {
      setError('Voice recognition not supported in this browser');
      return;
    }

    const recognition: SpeechRecognition = new SpeechRecognitionImpl();
    recognition.lang = 'en-GB';
    recognition.interimResults = true;
    recognition.continuous = false;

    // Use loose typing to avoid TS complaints about resultIndex / results
    recognition.onresult = (event: any) => {
      const startIndex =
        typeof event?.resultIndex === 'number' ? event.resultIndex : 0;
      const results = event?.results ?? [];
      let result = '';

      for (let i = startIndex; i < results.length; i++) {
        const item = results[i];
        if (item && item[0] && typeof item[0].transcript === 'string') {
          result += item[0].transcript;
        }
      }

      setTranscript(result.trim());
    };

    // Use loose typing here – SpeechRecognitionErrorEvent may not exist in lib.dom
    recognition.onerror = (event: any) => {
      const message =
        (event && (event as any).error) || 'Voice recognition error';
      setError(message);
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;

    return () => {
      recognition.stop();
      recognitionRef.current = null;
    };
  }, []);

  const startListening = () => {
    if (!recognitionRef.current) return;
    setTranscript('');
    setError(null);
    try {
      recognitionRef.current.start();
      setIsListening(true);
    } catch {
      // Ignore "already started" errors
    }
  };

  const stopListening = () => {
    if (!recognitionRef.current) return;
    recognitionRef.current.stop();
    setIsListening(false);
  };

  const resetTranscript = () => {
    setTranscript('');
    setError(null);
  };

  return {
    transcript,
    isListening,
    error,
    startListening,
    stopListening,
    resetTranscript,
  };
}
