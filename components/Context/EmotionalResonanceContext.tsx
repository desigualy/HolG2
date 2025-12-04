// components/Context/EmotionalResonanceContext.tsx
'use client';

import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useMemo,
} from 'react';

export type EmotionalResonanceLevel = 'calm' | 'engaged' | 'focused' | 'tired' | 'overwhelmed';

export interface EmotionalSnapshot {
  state: EmotionalResonanceLevel;
  timestamp: number;
  source?: string;
  notes?: string;
}

export interface EmotionalResonanceContextValue {
  current: EmotionalSnapshot;
  history: EmotionalSnapshot[];
  setState: (
    state: EmotionalResonanceLevel | EmotionalSnapshot,
    meta?: Partial<Omit<EmotionalSnapshot, 'state'>>
  ) => void;
  reset: (reason?: string) => void;
}

const defaultSnapshot: EmotionalSnapshot = {
  state: 'calm',
  timestamp: Date.now(),
  source: 'initial',
};

const EmotionalResonanceContext = createContext<
  EmotionalResonanceContextValue | undefined
>(undefined);

interface ProviderProps {
  children: React.ReactNode;
}

export const EmotionalResonanceProvider: React.FC<ProviderProps> = ({ children }) => {
  const [current, setCurrent] = useState<EmotionalSnapshot>(defaultSnapshot);
  const [history, setHistory] = useState<EmotionalSnapshot[]>([defaultSnapshot]);

  const setState: EmotionalResonanceContextValue['setState'] = useCallback(
    (state, meta) => {
      const snapshot: EmotionalSnapshot =
        typeof state === 'string'
          ? {
              ...defaultSnapshot,
              ...meta,
              state,
              timestamp: Date.now(),
            }
          : {
              ...state,
              timestamp: state.timestamp ?? Date.now(),
            };

      setCurrent(snapshot);
      setHistory((prev) => [snapshot, ...prev].slice(0, 200));
    },
    []
  );

  const reset: EmotionalResonanceContextValue['reset'] = useCallback((reason) => {
    const snapshot: EmotionalSnapshot = {
      state: 'calm',
      timestamp: Date.now(),
      source: reason ?? 'reset',
    };
    setCurrent(snapshot);
    setHistory([snapshot]);
  }, []);

  const value = useMemo<EmotionalResonanceContextValue>(
    () => ({
      current,
      history,
      setState,
      reset,
    }),
    [current, history, setState, reset]
  );

  return (
    <EmotionalResonanceContext.Provider value={value}>
      {children}
    </EmotionalResonanceContext.Provider>
  );
};

export const useEmotionalResonance = (): EmotionalResonanceContextValue => {
  const ctx = useContext(EmotionalResonanceContext);
  if (!ctx) {
    throw new Error(
      'useEmotionalResonance must be used within an EmotionalResonanceProvider'
    );
  }
  return ctx;
};

export default EmotionalResonanceContext;
