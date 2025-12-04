'use client';

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  type ReactNode
} from "react";

import type { EmotionalState } from "@/types/emotional";
import { useEmotionalResonance } from "@/hooks/emotional/useEmotionalResonance";

interface ForumContextProps {
  emotionalState: EmotionalState;
  trollDetected: boolean;
  groupTripMode: boolean;
}

const defaultEmotionalState: EmotionalState = {
  id: "forum-default",
  timestamp: Date.now(),
  dimensions: {
    calmness: 0.7,
    anxiety: 0.1,
    overwhelm: 0.1,
    excitement: 0.2,
    fatigue: 0.1,
  },
  resonanceVector: [0.7, 0.1, 0.1, 0.2, 0.1],
  stability: 0.9,
  metadata: {
    source: "forum-default",
    neurodiversityFactor: 0.2,
  }
};

export const ForumContext = createContext<ForumContextProps>({
  emotionalState: defaultEmotionalState,
  trollDetected: false,
  groupTripMode: false,
});

interface ProviderProps {
  children: ReactNode;
}

export const ForumProvider = ({ children }: ProviderProps) => {
  // Emotional resonance hook
  const { emotionalState } = useEmotionalResonance();

  const [trollDetected, setTrollDetected] = useState<boolean>(false);
  const [groupTripMode, setGroupTripMode] = useState<boolean>(false);

  useEffect(() => {
    // Troll Agent Listener
    const trollHandler = (event: CustomEvent<{ detected: boolean }>) => {
      setTrollDetected(event.detail.detected);
    };

    // Ms Trav-Elle Group Trip Listener
    const tripHandler = (event: CustomEvent<{ active: boolean }>) => {
      setGroupTripMode(event.detail.active);
    };

    window.addEventListener("troll-detection", trollHandler as EventListener);
    window.addEventListener("group-trip-mode", tripHandler as EventListener);

    return () => {
      window.removeEventListener("troll-detection", trollHandler as EventListener);
      window.removeEventListener("group-trip-mode", tripHandler as EventListener);
    };
  }, []);

  return (
    <ForumContext.Provider
      value={{
        emotionalState: emotionalState ?? defaultEmotionalState,
        trollDetected,
        groupTripMode,
      }}
    >
      {children}
    </ForumContext.Provider>
  );
};

export default function AutoStubComponent() {
  return null;
}
