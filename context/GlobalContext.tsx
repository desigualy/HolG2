'use client';

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  type ReactNode,
} from "react";

import type { EmotionalState } from "@/types/emotional";

interface GlobalContextProps {
  emotionalState: EmotionalState;
  dyslexiaMode: boolean;
  cognitiveLoad: boolean;
  setDyslexiaMode: (value: boolean) => void;
  setCognitiveLoad: (value: boolean) => void;
}

// Baseline emotional state for global shell
const DEFAULT_EMOTIONAL_STATE: EmotionalState = {
  id: "global-default",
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
    source: "global-default",
    neurodiversityFactor: 0.2,
  },
};

export const GlobalContext = createContext<GlobalContextProps>({
  emotionalState: DEFAULT_EMOTIONAL_STATE,
  dyslexiaMode: false,
  cognitiveLoad: false,
  setDyslexiaMode: () => {},
  setCognitiveLoad: () => {},
});

interface GlobalProviderProps {
  children: ReactNode;
}

export const GlobalProvider = ({ children }: GlobalProviderProps) => {
  const [emotionalState, setEmotionalState] =
    useState<EmotionalState>(DEFAULT_EMOTIONAL_STATE);
  const [dyslexiaMode, setDyslexiaMode] = useState(false);
  const [cognitiveLoad, setCognitiveLoad] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    // Emotional state events from elsewhere in the app
    const emotionHandler = (e: CustomEvent<{ state: EmotionalState }>) => {
      setEmotionalState(e.detail.state);
    };

    window.addEventListener(
      "emotional-state-change",
      emotionHandler as EventListener
    );

    // Accessibility: reduced-motion preference
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mediaQuery.matches);

    const mediaListener = (event: MediaQueryListEvent) => {
      setReducedMotion(event.matches);
    };

    mediaQuery.addEventListener("change", mediaListener);

    return () => {
      window.removeEventListener(
        "emotional-state-change",
        emotionHandler as EventListener
      );
      mediaQuery.removeEventListener("change", mediaListener);
    };
  }, []);

  // Derive a simple label for CSS class
  const emotionalLabel =
    (emotionalState as any)?.metadata?.label ?? "calm";

  return (
    <GlobalContext.Provider
      value={{
        emotionalState,
        dyslexiaMode,
        cognitiveLoad,
        setDyslexiaMode,
        setCognitiveLoad,
      }}
    >
      <div
        className={`resonance-${emotionalLabel}`}
        data-dyslexia-mode={dyslexiaMode}
        data-cognitive-load={cognitiveLoad}
        data-reduced-motion={reducedMotion}
      >
        {children}
      </div>
    </GlobalContext.Provider>
  );
};

// Convenience hook
export function useGlobalContext(): GlobalContextProps {
  const ctx = useContext(GlobalContext);
  if (!ctx) {
    throw new Error("useGlobalContext must be used within a GlobalProvider");
  }
  return ctx;
}

export default function AutoStubComponent() {
  return null;
}
