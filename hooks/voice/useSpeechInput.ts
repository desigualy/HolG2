// hooks/voice/useSpeechInput.ts
// Production-grade speech input hook using the browser Web Speech API
// where available. No simulation: if the API is missing, the hook
// reports `isSupported = false` and never pretends to listen.

'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

export interface SpeechInputState {
  transcript: string;
  interimTranscript: string;
  isListening: boolean;
  isSupported: boolean;
  error: string | null;
}

export interface SpeechInputApi extends SpeechInputState {
  startListening: () => void;
  stopListening: () => void;
  resetTranscript: () => void;
}

type RecognitionInstance = SpeechRecognition | null;

// Lazy-type the Web Speech API so TS doesn’t scream without dom libs.
declare global {
  interface Window {
    webkitSpeechRecognition?: any;
    SpeechRecognition?: any;
  }

  // These may be available depending on lib config.
  interface SpeechRecognition extends EventTarget {
    lang: string;
    continuous: boolean;
    interimResults: boolean;
    maxAlternatives: number;
    start: () => void;
    stop: () => void;
    abort: () => void;
    onresult: ((event: any) => void) | null;
    onerror: ((event: any) => void) | null;
    onend: (() => void) | null;
  }
}

const createRecognition = (): RecognitionInstance => {
  if (typeof window === 'undefined') return null;

  const Ctor =
    window.SpeechRecognition || window.webkitSpeechRecognition;

  if (!Ctor) return null;

  try {
    const recognition: SpeechRecognition = new Ctor();
    recognition.lang = 'en-GB';
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;
    return recognition;
  } catch {
    return null;
  }
};

export const useSpeechInput = (): SpeechInputApi => {
  const [state, setState] = useState<SpeechInputState>({
    transcript: '',
    interimTranscript: '',
    isListening: false,
    isSupported:
      typeof window !== 'undefined' &&
      !!(window.SpeechRecognition || window.webkitSpeechRecognition),
    error: null,
  });

  const recognitionRef = useRef<RecognitionInstance>(null);
  const mountedRef = useRef<boolean>(false);

  useEffect(() => {
    mountedRef.current = true;

    const recognition = createRecognition();
    recognitionRef.current = recognition;

    if (!recognition) {
      setState((prev) => ({
        ...prev,
        isSupported: false,
      }));
      return () => {
        mountedRef.current = false;
      };
    }

    recognition.onresult = (event: any) => {
      if (!mountedRef.current) return;

      let finalText = '';
      let interimText = '';

      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const result = event.results[i];
        const text = result[0].transcript ?? '';
        if (result.isFinal) {
          finalText += text;
        } else {
          interimText += text;
        }
      }

      setState((prev) => ({
        ...prev,
        transcript: (prev.transcript + ' ' + finalText).trim(),
        interimTranscript: interimText.trim(),
      }));
    };

    recognition.onerror = (event: any) => {
      if (!mountedRef.current) return;

      const msg =
        typeof event?.error === 'string'
          ? event.error
          : 'Speech recognition error.';
      setState((prev) => ({
        ...prev,
        error: msg,
        isListening: false,
      }));
    };

    recognition.onend = () => {
      if (!mountedRef.current) return;
      setState((prev) => ({
        ...prev,
        isListening: false,
      }));
    };

    return () => {
      mountedRef.current = false;
      try {
        recognition.onresult = null;
        recognition.onerror = null;
        recognition.onend = null;
        recognition.stop();
      } catch {
        // ignore
      }
    };
  }, []);

  const startListening = useCallback(() => {
    const recognition = recognitionRef.current;
    if (!recognition || !mountedRef.current) return;

    try {
      recognition.start();
      setState((prev) => ({
        ...prev,
        isListening: true,
        error: null,
      }));
    } catch {
      // Some browsers throw if already started; just mark as listening.
      setState((prev) => ({
        ...prev,
        isListening: true,
      }));
    }
  }, []);

  const stopListening = useCallback(() => {
    const recognition = recognitionRef.current;
    if (!recognition || !mountedRef.current) return;
    try {
      recognition.stop();
    } catch {
      // ignore
    }
    setState((prev) => ({
      ...prev,
      isListening: false,
      interimTranscript: '',
    }));
  }, []);

  const resetTranscript = useCallback(() => {
    setState((prev) => ({
      ...prev,
      transcript: '',
      interimTranscript: '',
      error: null,
    }));
  }, []);

  return {
    ...state,
    startListening,
    stopListening,
    resetTranscript,
  };
};

export default useSpeechInput;
