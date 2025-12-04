// context/EmotionalResonanceContext.tsx
'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  useEffect,
  ReactNode,
} from 'react';
import {
  createEmotionalEngine,
  type EmotionalEngine,
  type EmotionalState,
  type EmotionalShift,
  type EmotionalEngineSnapshot,
} from '@/lib/emotional/emotionalEngine';

export type { EmotionalState, EmotionalShift } from '@/lib/emotional/emotionalEngine';

export interface EmotionalResonanceContextValue {
  /** Full emotional state object */
  emotionalState: EmotionalState;
  /** Primary 0..1 resonance value */
  currentResonance: number;
  /** Alias kept for backward compatibility */
  resonanceLevel: number;
  /** Current Oracle tone label (e.g. "WINTER", "CALM_SEA") */
  oracleTone: string;
  /** Last applied shift, or null if none */
  lastShift: EmotionalShift | null;
  /** Recent positive/negative signals recorded by the engine */
  recentSignals: EmotionalEngineSnapshot['recentSignals'];

  /**
   * Blend a new emotional state into the current one.
   * intensity 0..1 (default 1).
   */
  updateEmotion: (newState: EmotionalState, intensity?: number) => void;

  /**
   * Nudge resonance by a delta (-1..1). This is used by
   * things like HealMonitor to gently steer toward a target.
   */
  shiftResonance: (delta: number, source?: string) => void;

  /** Convenience wrappers around positive/negative signals */
  addPositiveSignal: (label: string, magnitude?: number) => void;
  addNegativeSignal: (label: string, magnitude?: number) => void;

  /**
   * Optional Oracle integration – set semantic tone string.
   */
  setOracleTone: (tone: string) => void;

  /**
   * Wrap a payload in "resonance awareness". For now this is a no-op
   * passthrough, but kept for backward compatibility and future tuning.
   */
  applyResonance: <T>(payload: T, toneOverride?: string) => T;

  /** Hard reset back to default state */
  resetResonance: () => void;
}

const EmotionalResonanceContext = createContext<
  EmotionalResonanceContextValue | undefined
>(undefined);

interface ProviderProps {
  children: ReactNode;
}

/**
 * EmotionalResonanceProvider
 *
 * Thin React wrapper around the core emotional engine.
 * All actual math/state lives in lib/emotional/emotionalEngine.ts.
 */
export const EmotionalResonanceProvider: React.FC<ProviderProps> = ({
  children,
}) => {
  const engineRef = useRef<EmotionalEngine | null>(null);
  if (!engineRef.current) {
    engineRef.current = createEmotionalEngine();
  }

  const [snapshot, setSnapshot] = useState<EmotionalEngineSnapshot>(
    () => engineRef.current!.getSnapshot(),
  );

  const syncFromEngine = useCallback(() => {
    const engine = engineRef.current;
    if (!engine) return;
    setSnapshot(engine.getSnapshot());
  }, []);

  const updateEmotion = useCallback(
    (newState: EmotionalState, intensity?: number) => {
      const engine = engineRef.current;
      if (!engine) return;
      engine.updateEmotion(newState, intensity);
      syncFromEngine();
    },
    [syncFromEngine],
  );

  const shiftResonance = useCallback(
    (delta: number, source?: string) => {
      const engine = engineRef.current;
      if (!engine) return;
      engine.nudgeResonance(delta, source);
      syncFromEngine();
    },
    [syncFromEngine],
  );

  const addPositiveSignal = useCallback(
    (label: string, magnitude?: number) => {
      const engine = engineRef.current;
      if (!engine) return;
      engine.addSignal('positive', label, magnitude);
      syncFromEngine();
    },
    [syncFromEngine],
  );

  const addNegativeSignal = useCallback(
    (label: string, magnitude?: number) => {
      const engine = engineRef.current;
      if (!engine) return;
      engine.addSignal('negative', label, magnitude);
      syncFromEngine();
    },
    [syncFromEngine],
  );

  const setOracleTone = useCallback(
    (tone: string) => {
      const engine = engineRef.current;
      if (!engine) return;
      engine.setOracleTone(tone);
      syncFromEngine();
    },
    [syncFromEngine],
  );

  const applyResonance = useCallback(
    <T,>(payload: T, toneOverride?: string): T => {
      const engine = engineRef.current;
      if (!engine) return payload;
      return engine.applyResonance(payload, toneOverride);
    },
    [],
  );

  const resetResonance = useCallback(() => {
    const engine = engineRef.current;
    if (!engine) return;
    engine.reset();
    syncFromEngine();
  }, [syncFromEngine]);

  // Optional future: periodic decay / time-based adjustments.
  // For now we just keep the hook around in case we want to add
  // gentle drift based on lastUpdated.
  useEffect(() => {
    // placeholder for future time-based logic
  }, [snapshot.state.lastUpdated]);

  const value: EmotionalResonanceContextValue = useMemo(
    () => ({
      emotionalState: snapshot.state,
      currentResonance: snapshot.currentResonance,
      resonanceLevel: snapshot.currentResonance, // alias
      oracleTone: snapshot.oracleTone,
      lastShift: snapshot.lastShift,
      recentSignals: snapshot.recentSignals,
      updateEmotion,
      shiftResonance,
      addPositiveSignal,
      addNegativeSignal,
      setOracleTone,
      applyResonance,
      resetResonance,
    }),
    [
      snapshot,
      updateEmotion,
      shiftResonance,
      addPositiveSignal,
      addNegativeSignal,
      setOracleTone,
      applyResonance,
      resetResonance,
    ],
  );

  return (
    <EmotionalResonanceContext.Provider value={value}>
      {children}
    </EmotionalResonanceContext.Provider>
  );
};

/**
 * Hook used everywhere in the app.
 * This preserves the existing name you’ve been using.
 */
export const useEmotionalResonanceContext =
  (): EmotionalResonanceContextValue => {
    const ctx = useContext(EmotionalResonanceContext);
    if (!ctx) {
      throw new Error(
        'useEmotionalResonanceContext must be used within an EmotionalResonanceProvider',
      );
    }
    return ctx;
  };
