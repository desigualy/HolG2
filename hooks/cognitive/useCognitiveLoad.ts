// hooks/cognitive/useCognitiveLoad.ts
"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useEmotionalResonance } from "@/hooks/emotional/useEmotionalResonance";
import { useSessionMemory } from "@/hooks/useSessionMemory";
import { useVoiceProcessing } from "@/hooks/voice/useVoiceProcessing";

const COGNITIVE_UPDATE_INTERVAL = 3000; // Gentle 3-second monitoring
const HEAL_THRESHOLD = 70;             // Load percentage to trigger He@l
const ORACLE_THRESHOLD = 85;           // Load percentage to alert Oracle
const RECOVERY_COOLDOWN = 15000;       // 15-second cooldown after intervention

// Local types so we don't depend on broken '@/types/cognitive'
type CognitiveLevel =
  | "calm"
  | "balanced"
  | "moderate"
  | "high"
  | "critical"
  | "recovering";

type CognitiveFactor = {
  type: string;
  intensity: number;       // -100 to 100
  source: string;
  lastOccurrence: number;  // timestamp
};

export type CognitiveLoadState = {
  level: CognitiveLevel;
  percentage: number;                    // 0–100
  factors: CognitiveFactor[];
  lastIntervention: "heal" | "oracle" | null;
};

export type CognitiveEvent = {
  type: string;
  intensity: number; // +ve increases load, -ve reduces
  source?: string;
};

// Lightweight local replacement for missing monitorCognitiveLoad()
function monitorCognitiveLoad(params: {
  currentState: CognitiveLoadState;
  inactivityDuration: number; // ms
  resonanceImpact: number;    // 0–1
  isVoiceActive: boolean;
}): CognitiveLoadState {
  const { currentState, inactivityDuration, resonanceImpact, isVoiceActive } = params;

  let percentage = currentState.percentage;

  // Inactivity → gentle decay (mind settles a bit)
  const inactivitySeconds = inactivityDuration / 1000;
  const decay = Math.min(percentage, inactivitySeconds * 0.5); // 0.5% per second
  percentage -= decay;

  // Clamp resonance 0–1
  const r = Math.max(
    0,
    Math.min(
      1,
      Number.isFinite(resonanceImpact) ? resonanceImpact : 0.5
    )
  );

  // High resonance calms, low resonance strains
  if (r > 0.7) {
    percentage -= (r - 0.7) * 30; // up to -9%
  } else if (r < 0.3) {
    percentage += (0.3 - r) * 40; // up to +12%
  }

  // Voice active tends to lower load
  if (isVoiceActive) {
    percentage -= 5;
  }

  // Clamp 0–100
  percentage = Math.max(0, Math.min(100, percentage));

  return {
    ...currentState,
    percentage,
    level: mapLoadToLevel(percentage),
  };
}

// Lightweight local replacement for missing triggerHealIntervention()
function triggerHealIntervention(
  target: "heal" | "oracle",
  state: CognitiveLoadState
): void {
  // For now, just log – real He@l / Oracle hooks can be wired here.
  if (process.env.NODE_ENV === "development") {
    // eslint-disable-next-line no-console
    console.debug("[CognitiveLoad] Intervention:", target, state);
  }
}

// NOTE: return type is `any` on purpose to stay compatible with any existing usages
export function useCognitiveLoad(): any {
  const [loadState, setLoadState] = useState<CognitiveLoadState>({
    level: "calm",
    percentage: 0,
    factors: [],
    lastIntervention: null,
  });

  const [emotionalState, setEmotionalState] = useState<string>("neutral");
  const lastEventTimestamp = useRef<number>(Date.now());
  const interventionCooldown = useRef<boolean>(false);
  const monitoringInterval = useRef<NodeJS.Timeout | null>(null);

  // Emotional resonance: treat as optional with sensible numeric coercion
  const emotionalRaw = useEmotionalResonance() as any;
  const rawResonanceLevel = emotionalRaw?.resonanceLevel;

  let resonanceLevel: number;
  if (typeof rawResonanceLevel === "number") {
    resonanceLevel = rawResonanceLevel;
  } else if (typeof rawResonanceLevel === "string") {
    const parsed = parseFloat(rawResonanceLevel);
    resonanceLevel = Number.isFinite(parsed) ? parsed : 0.5;
  } else {
    resonanceLevel = 0.5;
  }

  // Session memory: key 'cognitiveLoad'
  const sessionMemory = useSessionMemory<CognitiveLoadState>("cognitiveLoad", {
    level: "calm",
    percentage: 0,
    factors: [],
    lastIntervention: null,
  });
  const { memory } = sessionMemory ?? {
    memory: null as CognitiveLoadState | null,
  };

  // Voice processing: treat isVoiceActive as boolean, not function
  const voice = useVoiceProcessing() as
    | {
        isVoiceActive?: boolean;
      }
    | undefined;
  const isVoiceActive = Boolean(voice?.isVoiceActive);

  // Recall previous cognitive state from session memory
  useEffect(() => {
    if (memory) {
      setLoadState((prev: CognitiveLoadState): CognitiveLoadState => ({
        ...prev,
        ...memory,
        level: "recovering",
      }));
    }
  }, [memory]);

  // Main cognitive monitoring engine
  const evaluateCognitiveLoad = useCallback(() => {
    const now = Date.now();
    const inactivityDuration = now - lastEventTimestamp.current;

    const newState = monitorCognitiveLoad({
      currentState: loadState,
      inactivityDuration,
      resonanceImpact: resonanceLevel,
      isVoiceActive,
    });

    setLoadState(newState);
    setEmotionalState(mapLoadToEmotion(newState.percentage));

    // Trigger interventions if thresholds are crossed
    if (!interventionCooldown.current) {
      if (newState.percentage >= ORACLE_THRESHOLD) {
        triggerHealIntervention("oracle", newState);
        setLoadState((prev: CognitiveLoadState) => ({
          ...prev,
          lastIntervention: "oracle",
          level: "critical",
        }));
        interventionCooldown.current = true;
        setTimeout(() => {
          interventionCooldown.current = false;
        }, RECOVERY_COOLDOWN);
      } else if (newState.percentage >= HEAL_THRESHOLD) {
        triggerHealIntervention("heal", newState);
        setLoadState((prev: CognitiveLoadState) => ({
          ...prev,
          lastIntervention: "heal",
          level: "high",
        }));
        interventionCooldown.current = true;
        setTimeout(() => {
          interventionCooldown.current = false;
        }, RECOVERY_COOLDOWN);
      }
    }
  }, [loadState, resonanceLevel, isVoiceActive]);

  // Register cognitive events from components
  const registerCognitiveEvent = useCallback((event: CognitiveEvent) => {
    lastEventTimestamp.current = Date.now();

    setLoadState((prev: CognitiveLoadState): CognitiveLoadState => {
      const updatedFactors: CognitiveFactor[] = [...prev.factors];

      const existingIndex = updatedFactors.findIndex(
        (f) => f.type === event.type
      );
      if (existingIndex >= 0) {
        updatedFactors[existingIndex] = {
          ...updatedFactors[existingIndex],
          intensity: Math.max(
            0,
            Math.min(
              100,
              updatedFactors[existingIndex].intensity + event.intensity
            )
          ),
          lastOccurrence: Date.now(),
        };
      } else {
        updatedFactors.push({
          type: event.type,
          intensity: Math.max(0, Math.min(100, event.intensity)),
          source: event.source || "unknown",
          lastOccurrence: Date.now(),
        });
      }

      const totalIntensity = updatedFactors.reduce(
        (sum, factor) => sum + factor.intensity,
        0
      );
      const weightedLoad = Math.min(
        100,
        updatedFactors.length ? totalIntensity / updatedFactors.length : 0
      );

      return {
        ...prev,
        factors: updatedFactors,
        percentage: weightedLoad,
        level: mapLoadToLevel(weightedLoad),
      };
    });
  }, []);

  // Start cognitive monitoring
  useEffect(() => {
    monitoringInterval.current = setInterval(
      evaluateCognitiveLoad,
      COGNITIVE_UPDATE_INTERVAL
    );

    return () => {
      if (monitoringInterval.current) {
        clearInterval(monitoringInterval.current);
      }
    };
  }, [evaluateCognitiveLoad]);

  // Voice interface reduces cognitive load
  useEffect(() => {
    if (isVoiceActive) {
      registerCognitiveEvent({
        type: "voice-engagement",
        intensity: -20, // Voice reduces load
        source: "voice-interface",
      });
    }
  }, [isVoiceActive, registerCognitiveEvent]);

  // Emotional resonance impacts cognitive load
  useEffect(() => {
    if (resonanceLevel > 0.7) {
      registerCognitiveEvent({
        type: "resonance-calming",
        intensity: -15 * resonanceLevel,
        source: "oracle",
      });
    } else if (resonanceLevel < 0.3) {
      registerCognitiveEvent({
        type: "resonance-strain",
        intensity: 10 * (1 - resonanceLevel),
        source: "oracle",
      });
    }
  }, [resonanceLevel, registerCognitiveEvent]);

  // Manual load reduction techniques
  const reduceLoad = useCallback(
    (amount: number, source: string) => {
      registerCognitiveEvent({
        type: "manual-reduction",
        intensity: -amount,
        source,
      });
    },
    [registerCognitiveEvent]
  );

  // Backwards-compatible helpers for any older callers
  const currentLoad = loadState.percentage / 100;
  const adaptations: string[] = [];

  return {
    loadState,
    emotionalState,
    registerCognitiveEvent,
    reduceLoad,
    currentLoad,
    adaptations,
  };
}

// Helper: Map percentage to cognitive state
function mapLoadToLevel(percentage: number): CognitiveLoadState["level"] {
  if (percentage < 30) return "calm";
  if (percentage < 50) return "balanced";
  if (percentage < 70) return "moderate";
  if (percentage < 85) return "high";
  return "critical";
}

// Helper: Map cognitive load to emotional state label
function mapLoadToEmotion(percentage: number): string {
  if (percentage < 30) return "serene";
  if (percentage < 50) return "focused";
  if (percentage < 70) return "stretched";
  if (percentage < 85) return "strained";
  return "overwhelmed";
}
