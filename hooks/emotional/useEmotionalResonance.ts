// hooks/emotional/useEmotionalResonance.ts
'use client';

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type EmotionalState =
  | 'calm'
  | 'focused'
  | 'stressed'
  | 'overwhelmed'
  | 'excited'
  | 'tired'
  | string;

export type ResonanceLevel = 'low' | 'medium' | 'high';

export interface EmotionalShift {
  from: EmotionalState;
  to: EmotionalState;
  magnitude: number;
  source?: string;
  timestamp: number;
}

// Options for the hook
export interface UseEmotionalResonanceOptions {
  initialState?: EmotionalState;
  initialResonance?: number; // 0–1
  trackHistory?: boolean;
}

// Return shape
export interface UseEmotionalResonanceResult {
  emotionalState: EmotionalState;
  resonanceLevel: ResonanceLevel;
  oracleTone: 'neutral' | 'soothing' | 'uplifting';
  lastShift: EmotionalShift | null;
  history: EmotionalShift[];
  currentResonance: number;

  updateEmotion: (
    next: EmotionalState,
    magnitude?: number,
    source?: string,
  ) => void;

  calm: (magnitude?: number, source?: string) => void;
  boost: (magnitude?: number, source?: string) => void;

  applyResonance: (level: number, source?: string) => number;
  applyOracleStabilization: () => void;
}

// Clamp helper
const clamp = (value: number, min = 0, max = 1): number =>
  Math.max(min, Math.min(max, value));

// ---------------------------------------------------------------------------
// Core hook
// ---------------------------------------------------------------------------

export function useEmotionalResonance(
  options: UseEmotionalResonanceOptions = {},
): UseEmotionalResonanceResult {
  const {
    initialState = 'calm',
    initialResonance = 0.5,
    trackHistory = true,
  } = options;

  const [emotionalState, setEmotionalState] =
    useState<EmotionalState>(initialState);

  const [currentResonance, setCurrentResonance] =
    useState<number>(clamp(initialResonance));

  const [lastShift, setLastShift] = useState<EmotionalShift | null>(null);
  const [history, setHistory] = useState<EmotionalShift[]>([]);

  const mountedRef = useRef(false);

  // Derive resonance level
  const resonanceLevel: ResonanceLevel = useMemo(() => {
    if (currentResonance < 0.33) return 'low';
    if (currentResonance < 0.66) return 'medium';
    return 'high';
  }, [currentResonance]);

  // Derive "tone" used by Oracle / UI
  const oracleTone: 'neutral' | 'soothing' | 'uplifting' = useMemo(() => {
    if (resonanceLevel === 'high') return 'uplifting';
    if (resonanceLevel === 'medium') return 'soothing';
    return 'neutral';
  }, [resonanceLevel]);

  const pushHistory = useCallback(
    (shift: EmotionalShift) => {
      if (!trackHistory) return;
      setHistory(prev => {
        const next = [...prev, shift];
        // keep history bounded so it doesn't grow forever
        if (next.length > 128) next.shift();
        return next;
      });
    },
    [trackHistory],
  );

  const registerShift = useCallback(
    (next: EmotionalState, magnitude: number, source?: string) => {
      const shift: EmotionalShift = {
        from: emotionalState,
        to: next,
        magnitude,
        source,
        timestamp: Date.now(),
      };
      setLastShift(shift);
      pushHistory(shift);
    },
    [emotionalState, pushHistory],
  );

  const updateEmotion = useCallback(
    (next: EmotionalState, magnitude: number = 0.25, source?: string) => {
      registerShift(next, magnitude, source);

      setEmotionalState(next);
      setCurrentResonance(prev => {
        // heuristic: calm reduces, everything else nudges up
        const direction = next === 'calm' ? -1 : 1;
        const delta = magnitude * 0.5 * direction;
        return clamp(prev + delta);
      });
    },
    [registerShift],
  );

  const calm = useCallback(
    (magnitude: number = 0.2, source = 'calm') => {
      updateEmotion('calm', magnitude, source);
    },
    [updateEmotion],
  );

  const boost = useCallback(
    (magnitude: number = 0.2, source = 'boost') => {
      updateEmotion('excited', magnitude, source);
    },
    [updateEmotion],
  );

  const applyResonance = useCallback(
    (level: number, source?: string) => {
      const clamped = clamp(level);
      const previous = currentResonance;

      setCurrentResonance(clamped);

      const magnitude = Math.abs(clamped - previous);

      const shift: EmotionalShift = {
        from: emotionalState,
        to: emotionalState,
        magnitude,
        source: source ?? 'resonance',
        timestamp: Date.now(),
      };

      setLastShift(shift);
      pushHistory(shift);

      return clamped;
    },
    [currentResonance, emotionalState, pushHistory],
  );

  const applyOracleStabilization = useCallback(() => {
    setCurrentResonance(prev => {
      if (prev > 0.8) {
        // too hot – bring it down
        return clamp(prev - 0.15);
      }
      if (prev < 0.2) {
        // too flat – lift a bit
        return clamp(prev + 0.15);
      }
      return prev;
    });
  }, []);

  // mark mounted (in case somebody wants to gate behaviour client-only)
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  return {
    emotionalState,
    resonanceLevel,
    oracleTone,
    lastShift,
    history,
    currentResonance,
    updateEmotion,
    calm,
    boost,
    applyResonance,
    applyOracleStabilization,
  };
}
