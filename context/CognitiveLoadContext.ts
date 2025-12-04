// context/CognitiveLoadContext.ts
//
// React context wrapper around useCognitiveLoad() so that
// multiple components can share a single cognitive load
// state instead of each running their own tracker.

'use client';

import React, {
  createContext,
  useContext,
  type ReactNode,
} from 'react';
import { useCognitiveLoad } from '@/hooks/cognitive/useCognitiveLoad';

// Structural copy of the shape returned by useCognitiveLoad().
// We keep this local to avoid tight coupling to any broken types.
export interface CognitiveLoadState {
  level: 'calm' | 'balanced' | 'moderate' | 'high' | 'critical';
  percentage: number; // 0–100
  factors: any[];
  lastIntervention: 'heal' | 'oracle' | null;
}

export interface CognitiveLoadContextValue {
  loadState: CognitiveLoadState;
  emotionalState: string;
  registerCognitiveEvent: (event: {
    type: string;
    intensity: number;
    source?: string;
  }) => void;
  reduceLoad: (amount: number, source?: string) => void;
  currentLoad: number; // 0–1
  adaptations: string[];
}

const defaultValue: CognitiveLoadContextValue = {
  loadState: {
    level: 'calm',
    percentage: 0,
    factors: [],
    lastIntervention: null,
  },
  emotionalState: 'neutral',
  registerCognitiveEvent: () => {},
  reduceLoad: () => {},
  currentLoad: 0,
  adaptations: [],
};

export const CognitiveLoadContext =
  createContext<CognitiveLoadContextValue>(defaultValue);

export const CognitiveLoadProvider: React.FC<{
  children: ReactNode;
}> = ({ children }) => {
  const hookValue = (useCognitiveLoad() as any) ?? {};

  const value: CognitiveLoadContextValue = {
    loadState:
      hookValue.loadState ?? defaultValue.loadState,
    emotionalState:
      hookValue.emotionalState ?? defaultValue.emotionalState,
    registerCognitiveEvent:
      hookValue.registerCognitiveEvent ??
      defaultValue.registerCognitiveEvent,
    reduceLoad:
      hookValue.reduceLoad ?? defaultValue.reduceLoad,
    currentLoad:
      typeof hookValue.currentLoad === 'number'
        ? hookValue.currentLoad
        : defaultValue.currentLoad,
    adaptations:
      Array.isArray(hookValue.adaptations)
        ? hookValue.adaptations
        : defaultValue.adaptations,
  };

  return React.createElement(
    CognitiveLoadContext.Provider,
    { value },
    children,
  );
};

export const useCognitiveLoadContext =
  (): CognitiveLoadContextValue =>
    useContext(CognitiveLoadContext);

export default CognitiveLoadProvider;
