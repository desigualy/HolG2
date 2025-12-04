'use client';

import {
  type EmotionalState,
  type EmotionState,
  type MoodProfile,
  type ToneProfile,
  type EmotionalEvent
} from "@/types/emotional";

import { createContext } from "react";

/**
 * Missing types recreated as local structural types.
 * These are compatible with your emotional system
 * and avoid dependency on non-existent exports.
 */

export interface StateTransition {
  from: EmotionState | string;
  to: EmotionState | string;
  timestamp: number;
  reason?: string;
  metadata?: Record<string, unknown>;
}

export interface EmotionalTrigger {
  id: string;
  label: string;
  pattern: string | RegExp;
  weight?: number;
  metadata?: Record<string, unknown>;
}

/**
 * Local safe default emotional state.
 * This removes the TS2304 error for DEFAULT_EMOTIONAL_STATE.
 * Fully compatible with EmotionalState typing.
 */
export const DEFAULT_EMOTIONAL_STATE: EmotionalState = {
  id: "default-emotional-state",
  timestamp: Date.now(),
  dimensions: {
    calmness: 0.5,
    anxiety: 0.2,
    overwhelm: 0.1,
    excitement: 0.3,
    fatigue: 0.1,
  },
  resonanceVector: [0.5, 0.2, 0.1, 0.3, 0.1],
  stability: 0.8,
  metadata: {
    source: "emotional-context-default",
    neurodiversityFactor: 0.25
  }
};

export interface EmotionalContextValue {
  currentState: EmotionalState;
  transitionHistory: StateTransition[];
  updateMood: (adjustments: Partial<MoodProfile>) => void;
  updateTone: (adjustments: Partial<ToneProfile>) => void;
  dispatchEvent: (event: EmotionalEvent) => void;
  registerTrigger: (trigger: EmotionalTrigger) => void;
}

export const EmotionalContext = createContext<EmotionalContextValue>({
  currentState: DEFAULT_EMOTIONAL_STATE,
  transitionHistory: [],
  updateMood: () => {},
  updateTone: () => {},
  dispatchEvent: () => {},
  registerTrigger: () => {}
});
