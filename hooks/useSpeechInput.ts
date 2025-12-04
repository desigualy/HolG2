// hooks/useSpeechInput.ts
'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

interface SpeechInputState {
  transcript: string;
  isListening: boolean;
  error: string | null;
}

interface UseSpeechInputResult extends SpeechInputState {
  startListening: () => void;
  stopListening: () => void;
  resetTranscript: () => void;
}

// ---- Minimal Web Speech API typings so TS doesn't complain ----

// Instance shape of the browser's SpeechRecognition
declare global {
  interface SpeechRecognition {
    continuous: boolean;
    interimResults: boolean;
    lang: string;
    start: () => void;
    stop: () => void;
    onresult: ((event: SpeechRecognitionEvent) => void) | null;
    onerror: ((event: SpeechRecognitionErrorEvent) => void) | null;
    onend: (() => void) | null;
  }

  interface SpeechRecognitionEvent extends Event {
    readonly results: {
      length: number;
      [index: number]: {
        0: {
          transcript: string;
        };
      };
    };
  }

  interface SpeechRecognitionErrorEvent extends Event {
    readonly error: string;
    readonly message?: string;
  }

  interface Window {
    SpeechRecognition?: new () => SpeechRecognition;
    webkitSpeechRecognition?: new () => SpeechRecognition;
  }
}

// Minimal Web Speech API constructor typing so TS doesn't whinge
type SpeechRecognitionConstructor =
  | (new () => SpeechRecognition)
  | undefined;

/**
 * useSpeechInput
 *
 * Wraps the browser's Web Speech API (where available).
 * Fails gracefully if unsupported.
 */
export function useSpeechInput(): UseSpeechInputResult {
  const [transcript, setTranscript] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const recognitionRef = useRef<SpeechRecognition | null>(null);

  // Initialise speech recognition on the client
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const SpeechRecognition =
      (window as any).SpeechRecognition as SpeechRecognitionConstructor ??
      window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setError('Speech recognition is not supported in this browser.');
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = 'en-GB';

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      let fullTranscript = '';
      for (let i = 0; i < event.results.length; i++) {
        fullTranscript += event.results[i][0].transcript;
      }
      setTranscript(fullTranscript.trim());
    };

    recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
      setError(event.error || 'Speech recognition error');
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;

    return () => {
      try {
        recognition.onresult = null as any;
        recognition.onerror = null as any;
        recognition.onend = null as any;
        recognition.stop();
      } catch {
        // ignore cleanup errors
      }
      recognitionRef.current = null;
    };
  }, []);

  const startListening = useCallback(() => {
    setError(null);

    if (!recognitionRef.current) {
      setError('Speech recognition is not available.');
      return;
    }

    try {
      setTranscript('');
      setIsListening(true);
      recognitionRef.current.start();
    } catch (err) {
      console.error('startListening error', err);
      setError('Could not start listening.');
      setIsListening(false);
    }
  }, []);

  const stopListening = useCallback(() => {
    if (!recognitionRef.current) return;

    try {
      recognitionRef.current.stop();
      setIsListening(false);
    } catch (err) {
      console.error('stopListening error', err);
    }
  }, []);

  const resetTranscript = useCallback(() => {
    setTranscript('');
  }, []);

  return {
    transcript,
    isListening,
    error,
    startListening,
    stopListening,
    resetTranscript,
  };
}
