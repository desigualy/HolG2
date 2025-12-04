// hooks/agents/useMsTravElle.ts
"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import { useEmotionalResonance } from "@/hooks/emotional/useEmotionalResonance";
import { useCognitiveLoad } from "@/hooks/cognitive/useCognitiveLoad";

/**
 * Local types – decoupled from external type modules to avoid mismatch
 */

export type CognitiveLoadLevel = "low" | "medium" | "high" | "critical";

export interface ResonanceDimension {
  dimension: string;
  intensity: number; // 0–1
}

export type ResonanceVector = ResonanceDimension[];

export interface EmotionalTag {
  dimension: string;
  weight: number; // 0–1
}

export interface JourneyRequest {
  destination: string;
  duration: number; // days
  budgetRange?: [number, number];
  travelDates?: {
    start: string; // ISO
    end: string; // ISO
  };
  preferences?: string[];
  accessibilityNeeds?: string[];
  departingFrom?: string;
  notes?: string;
}

export interface Itinerary {
  id?: string;
  destination: string;
  duration: number;
  summary: string;
  details?: string;
  emotionalTags: EmotionalTag[];
  resonanceVector: ResonanceVector;
  meta?: Record<string, any>;
}

interface MsTravElleState {
  isGenerating: boolean;
  currentItinerary: Itinerary | null;
  suggestions: Itinerary[];
  resonanceMatch: number;
  cognitiveLoad: CognitiveLoadLevel;
  error: string | null;
  darkStreamActive: boolean;
}

interface UseMsTravElleReturn {
  // State
  state: MsTravElleState;

  // Core Actions
  generateJourney: (request: JourneyRequest) => Promise<Itinerary | null>;
  refineItinerary: (feedback: string) => Promise<Itinerary | null>;
  activateDarkStream: (enable: boolean) => void;

  // Emotional Resonance
  currentResonance: ResonanceVector;
  resonanceCompatibility: number;

  // Cognitive Safety
  isWithinCognitiveLimits: boolean;
  pauseForRecovery: () => void;

  // Voice Integration
  speakItinerary: (itinerary: Itinerary) => Promise<void>;
}

// Constants for neurodiverse safety
const COGNITIVE_LOAD_LIMITS = {
  WARNING: 0.7,
  CRITICAL: 0.9,
  RECOVERY_TIME: 30000, // 30 seconds
};

const RESONANCE_THRESHOLDS = {
  MIN_COMPATIBILITY: 0.3,
  IDEAL_COMPATIBILITY: 0.7,
};

/**
 * Ms Trav-Elle Hook - Journey Sculptor Agent
 *
 * A poetic itinerary designer that suggests trips based on mood, resonance, and cognitive load.
 * Integrates with Dreamweaver LLM via /api/agents/ms-trav-elle/* routes.
 */
export const useMsTravElle = (): UseMsTravElleReturn => {
  // Core state
  const [state, setState] = useState<MsTravElleState>({
    isGenerating: false,
    currentItinerary: null,
    suggestions: [],
    resonanceMatch: 0,
    cognitiveLoad: "low",
    error: null,
    darkStreamActive: false,
  });

  // Local view of current resonance
  const [currentResonance, setCurrentResonance] = useState<ResonanceVector>(
    []
  );

  // Hook integrations (treated as best-effort; we don't trust their full shape)
  const emotional = useEmotionalResonance() as any;
  const cognitive = useCognitiveLoad() as any;

  // Async control
  const abortControllerRef = useRef<AbortController | null>(null);
  const recoveryTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  /**
   * Helper: get current numeric cognitive load from hook if available
   */
  const getCurrentLoad = useCallback((): number => {
    try {
      if (typeof cognitive?.getLoad === "function") {
        return cognitive.getLoad();
      }
    } catch {
      // ignore
    }
    // Fallback – unknown load assumed low
    return 0;
  }, [cognitive]);

  /**
   * Helper: clamp number between 0 and 1
   */
  const clamp01 = (value: number): number =>
    Math.max(0, Math.min(1, value));

  /**
   * Calculate resonance compatibility between the itinerary and the current resonance vector.
   * Simple weighted dot-product based on emotional tags.
   */
  const calculateResonanceCompatibility = useCallback(
    (itinerary: Itinerary, baseResonance: ResonanceVector): number => {
      const resonance = baseResonance.length
        ? baseResonance
        : itinerary.resonanceVector || [];

      if (!itinerary.emotionalTags.length || !resonance.length) {
        return RESONANCE_THRESHOLDS.MIN_COMPATIBILITY;
      }

      let weightedSum = 0;
      let totalWeight = 0;

      for (const tag of itinerary.emotionalTags) {
        const weight = clamp01(tag.weight);
        const match = resonance.find(
          (r) => r.dimension === tag.dimension
        );
        const intensity = match?.intensity ?? 0;
        weightedSum += intensity * weight;
        totalWeight += weight;
      }

      if (totalWeight === 0) return RESONANCE_THRESHOLDS.MIN_COMPATIBILITY;

      const score = clamp01(weightedSum / totalWeight);
      return score;
    },
    []
  );

  /**
   * Generate journey itinerary with emotional + cognitive awareness
   */
  const generateJourney = useCallback(
    async (request: JourneyRequest): Promise<Itinerary | null> => {
      const currentLoad = getCurrentLoad();

      // Cognitive load safety check
      if (currentLoad > COGNITIVE_LOAD_LIMITS.CRITICAL) {
        setState((prev) => ({
          ...prev,
          error:
            "Cognitive load too high. Please rest before continuing journey planning.",
        }));
        return null;
      }

      // Best-effort nudge to emotional hook
      try {
        emotional?.updateEmotion?.("engaged", 0.3);
      } catch {
        // ignore
      }

      // Cancel any ongoing requests
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }

      const abortController = new AbortController();
      abortControllerRef.current = abortController;

      setState((prev) => ({
        ...prev,
        isGenerating: true,
        error: null,
      }));

      try {
        const resonanceRequest = {
          ...request,
          resonanceVector: currentResonance,
          cognitiveLoad: currentLoad,
          darkStream: state.darkStreamActive,
          timestamp: Date.now(),
        };

        const response = await fetch("/api/agents/ms-trav-elle/generate", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Cognitive-Load": currentLoad.toString(),
          },
          body: JSON.stringify(resonanceRequest),
          signal: abortController.signal,
        });

        if (!response.ok) {
          throw new Error(
            `Journey generation failed: ${response.status} ${response.statusText}`
          );
        }

        const itinerary = (await response.json()) as Itinerary;

        // Update local resonance from itinerary
        setCurrentResonance(itinerary.resonanceVector || []);

        const compatibility = calculateResonanceCompatibility(
          itinerary,
          itinerary.resonanceVector
        );

        setState((prev) => ({
          ...prev,
          isGenerating: false,
          currentItinerary: itinerary,
          resonanceMatch: compatibility,
          suggestions:
            compatibility > RESONANCE_THRESHOLDS.MIN_COMPATIBILITY
              ? [...prev.suggestions, itinerary].slice(-5) // keep last 5
              : prev.suggestions,
        }));

        return itinerary;
      } catch (error: any) {
        if (error?.name === "AbortError") {
          // Request was cancelled – silent
          return null;
        }

        console.error("[MsTravElle] Journey generation error:", error);

        setState((prev) => ({
          ...prev,
          isGenerating: false,
          error:
            "Journey sculpting failed. The resonance was disrupted. Please try again.",
        }));

        return null;
      }
    },
    [
      calculateResonanceCompatibility,
      currentResonance,
      emotional,
      getCurrentLoad,
      state.darkStreamActive,
    ]
  );

  /**
   * Refine itinerary based on user feedback
   */
  const refineItinerary = useCallback(
    async (feedback: string): Promise<Itinerary | null> => {
      if (!state.currentItinerary) {
        setState((prev) => ({
          ...prev,
          error: "No itinerary available to refine.",
        }));
        return null;
      }

      if (feedback.trim().length < 5) {
        setState((prev) => ({
          ...prev,
          error: "Please provide more detailed feedback.",
        }));
        return null;
      }

      const currentLoad = getCurrentLoad();

      setState((prev) => ({
        ...prev,
        isGenerating: true,
        error: null,
      }));

      try {
        const refinementRequest = {
          baseItinerary: state.currentItinerary,
          feedback,
          resonanceVector: currentResonance,
          cognitiveLoad: currentLoad,
        };

        const response = await fetch("/api/agents/ms-trav-elle/refine", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(refinementRequest),
        });

        if (!response.ok) {
          throw new Error(
            `Refinement failed: ${response.status} ${response.statusText}`
          );
        }

        const refinedItinerary = (await response.json()) as Itinerary;
        const compatibility = calculateResonanceCompatibility(
          refinedItinerary,
          currentResonance
        );

        setCurrentResonance(refinedItinerary.resonanceVector || []);

        setState((prev) => ({
          ...prev,
          isGenerating: false,
          currentItinerary: refinedItinerary,
          resonanceMatch: compatibility,
        }));

        return refinedItinerary;
      } catch (error: any) {
        console.error("[MsTravElle] Refinement error:", error);

        setState((prev) => ({
          ...prev,
          isGenerating: false,
          error:
            "Refinement failed. The poetic thread was lost. Please try again.",
        }));

        return null;
      }
    },
    [
      state.currentItinerary,
      currentResonance,
      calculateResonanceCompatibility,
      getCurrentLoad,
    ]
  );

  /**
   * Activate Dark Stream for hidden travel signals
   */
  const activateDarkStream = useCallback(
    (enable: boolean) => {
      const currentLoad = getCurrentLoad();

      if (enable && currentLoad > COGNITIVE_LOAD_LIMITS.WARNING) {
        setState((prev) => ({
          ...prev,
          error:
            "Cognitive load too high for dark stream activation. Rest first.",
        }));
        return;
      }

      setState((prev) => ({
        ...prev,
        darkStreamActive: enable,
        error: enable ? null : prev.error,
      }));
    },
    [getCurrentLoad]
  );

  /**
   * Generate poetic description for itinerary
   */
  const generatePoeticDescription = (itinerary: Itinerary): string => {
    const { destination, duration, emotionalTags, resonanceVector } = itinerary;

    const primaryEmotion = emotionalTags[0]?.dimension || "calm";
    const match = resonanceVector.find(
      (r) => r.dimension === primaryEmotion
    );
    const intensity = match?.intensity ?? 0.5;

    const poeticFragments: Record<string, string[]> = {
      calm: [
        `A gentle ${duration}-day sojourn to ${destination}, where time flows like a quiet river.`,
        `${destination} awaits with open arms for your ${duration}-day embrace of tranquility.`,
        `Let ${destination} cradle you for ${duration} days of serene discovery.`,
      ],
      excited: [
        `An exhilarating ${duration}-day adventure to ${destination}, pulsating with vibrant energy!`,
        `${destination} calls for ${duration} days of thrilling exploration and joyful discovery.`,
        `Prepare for ${duration} electrifying days in ${destination}, where every moment sparkles.`,
      ],
      overwhelmed: [
        `A carefully paced ${duration}-day journey to ${destination}, with space to breathe and be.`,
        `${destination} offers ${duration} days of gentle exploration at your own rhythm.`,
        `Find your center in ${destination} over ${duration} thoughtfully curated days.`,
      ],
    };

    const fragments =
      poeticFragments[primaryEmotion] ?? poeticFragments.calm;
    const baseDescription =
      fragments[Math.floor(Math.random() * fragments.length)];

    if (intensity > 0.8) {
      return `${baseDescription} The resonance here feels particularly profound.`;
    } else if (intensity < 0.3) {
      return `${baseDescription} A subtle, gentle experience awaits.`;
    }

    return baseDescription;
  };

  /**
   * Speak itinerary using browser speech synthesis
   */
  const speakItinerary = useCallback(
    async (itinerary: Itinerary): Promise<void> => {
      if (typeof window === "undefined" || !window.speechSynthesis) {
        return;
      }

      const description = generatePoeticDescription(itinerary);
      const utterance = new SpeechSynthesisUtterance(description);

      return new Promise<void>((resolve) => {
        utterance.onend = () => resolve();
        utterance.onerror = () => resolve();
        window.speechSynthesis.speak(utterance);
      });
    },
    []
  );

  /**
   * Pause for cognitive recovery
   */
  const pauseForRecovery = useCallback(() => {
    setState((prev) => ({ ...prev, isGenerating: false }));

    if (recoveryTimeoutRef.current) {
      clearTimeout(recoveryTimeoutRef.current);
    }

    recoveryTimeoutRef.current = setTimeout(() => {
      try {
        (cognitive as any)?.triggerRecovery?.();
      } catch {
        // ignore
      }
      setState((prev) => ({ ...prev, error: null }));
    }, COGNITIVE_LOAD_LIMITS.RECOVERY_TIME);
  }, [cognitive]);

  /**
   * Update cognitive load label when underlying numeric load changes
   */
  useEffect(() => {
    const load = getCurrentLoad();
    let loadLevel: CognitiveLoadLevel = "low";

    if (load > COGNITIVE_LOAD_LIMITS.CRITICAL) {
      loadLevel = "critical";
    } else if (load > COGNITIVE_LOAD_LIMITS.WARNING) {
      loadLevel = "high";
    } else if (load > 0.3) {
      loadLevel = "medium";
    }

    setState((prev) => ({ ...prev, cognitiveLoad: loadLevel }));
  }, [getCurrentLoad]);

  /**
   * Cleanup on unmount
   */
  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
      if (recoveryTimeoutRef.current) {
        clearTimeout(recoveryTimeoutRef.current);
      }
    };
  }, []);

  // Overall resonance compatibility for current itinerary
  const resonanceCompatibility = state.currentItinerary
    ? calculateResonanceCompatibility(
        state.currentItinerary,
        currentResonance
      )
    : 0;

  const isWithinCognitiveLimits =
    getCurrentLoad() <= COGNITIVE_LOAD_LIMITS.WARNING;

  return {
    // State
    state,

    // Core actions
    generateJourney,
    refineItinerary,
    activateDarkStream,

    // Emotional resonance
    currentResonance,
    resonanceCompatibility,

    // Cognitive safety
    isWithinCognitiveLimits,
    pauseForRecovery,

    // Voice
    speakItinerary,
  };
};

export default useMsTravElle;
