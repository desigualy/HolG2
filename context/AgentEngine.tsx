"use client";

import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  type ReactNode,
} from "react";

import { useEmotionalResonance } from "@/hooks/emotional/useEmotionalResonance";
import { useVoiceProcessing } from "@/hooks/voice/useVoiceProcessing";
import { useSoulprintContinuity } from "@/hooks/soulprint/useSoulprintContinuity";

/**
 * Local structural agent types – we deliberately avoid depending on '@/types/agent'
 * because those exports are missing / unstable.
 */

export interface AgentMessage {
  id: string;
  agentId: string;
  role: "user" | "assistant" | "system";
  content: string;
  timestamp: number;
  meta?: Record<string, unknown>;
}

export interface AgentState {
  id: string;
  name: string;
  status: "idle" | "thinking" | "responding" | "error";
  messages: AgentMessage[];
  lastUpdated: number;
  context?: Record<string, unknown>;
  [key: string]: unknown;
}

export interface AgentInvocation {
  agentId: string;
  input: string;
  context?: Record<string, unknown>;
}

/**
 * Options for neurodiverse-aware delay scheduling.
 */
export interface NeurodiverseTimeOptions {
  bias?: "urgent" | "calm";
  jitter?: number; // 0–1
}

/**
 * The core engine context value.
 *
 * Right now the live agents (Ch@, CARTA, Cart-Elle, Ms Trav-Elle)
 * only rely on:
 *  - agentState
 *  - setAgentState
 *  - setDestinationContext
 *
 * We also expose:
 *  - emotional (from useEmotionalResonance)
 *  - voice (from useVoiceProcessing)
 *  - soulprint (from useSoulprintContinuity)
 *  - scheduleDelay (local neurodiverse delay helper)
 */

export interface AgentEngineContextValue {
  /**
   * Shared cross-agent state – used by Ch@, CARTA, Cart-Elle, Ms Trav-Elle, etc.
   * Example keys:
   *  - destination
   *  - destinationContext
   *  - destinationOverlay
   *  - lastQuery
   */
  agentState: Record<string, unknown>;

  /**
   * Shallow merge into the global agent state.
   */
  setAgentState: (partial: Record<string, unknown>) => void;

  /**
   * Helper specifically for routing destination context used by CARTA / Cart-Elle /
   * Ms Trav-Elle overlays.
   */
  setDestinationContext: (context: Record<string, unknown>) => void;

  /**
   * Clear the destination context entirely.
   */
  clearDestinationContext: () => void;

  /**
   * Emotional resonance engine – passed through from useEmotionalResonance.
   * This gives callers access to:
   *  - emotionalState
   *  - resonanceLevel
   *  - oracleTone
   *  - lastShift
   *  - updateEmotion / calm / boost / applyOracleStabilization / applyResonance
   */
  emotional: ReturnType<typeof useEmotionalResonance>;

  /**
   * Voice processing engine – passed through from useVoiceProcessing.
   */
  voice: ReturnType<typeof useVoiceProcessing>;

  /**
   * Soulprint continuity – passed through from useSoulprintContinuity.
   */
  soulprint: ReturnType<typeof useSoulprintContinuity>;

  /**
   * Neurodiverse-aware delay helper.
   */
  scheduleDelay: (
    minMs: number,
    maxMs: number,
    options?: NeurodiverseTimeOptions
  ) => number;
}

const AgentEngineContext = createContext<AgentEngineContextValue | null>(null);

interface AgentEngineProviderProps {
  children: ReactNode;
}

/**
 * Local helper to compute a neurodiverse-aware delay.
 *
 * We use:
 *  - resonanceLevel to skew between min/max
 *  - bias ("urgent" | "calm") to compress/expand delays
 *  - jitter to add a bit of randomness
 */
function computeNeurodiverseDelay(
  resonanceLevel: number,
  minMs: number,
  maxMs: number,
  options?: NeurodiverseTimeOptions
): number {
  const clampedRes = Math.min(Math.max(resonanceLevel, 0), 1);

  // Base between min and max
  const base = minMs + (maxMs - minMs) * (1 - clampedRes);

  // Bias: urgent -> shorter, calm -> longer
  let biased = base;
  if (options?.bias === "urgent") {
    biased = minMs + (base - minMs) * 0.6;
  } else if (options?.bias === "calm") {
    biased = base + (maxMs - base) * 0.4;
  }

  // Jitter: ±jitter%
  const jitter = options?.jitter ?? 0.15;
  const factor = 1 + (Math.random() * 2 - 1) * jitter;

  return Math.round(biased * factor);
}

/**
 * AgentEngineProvider
 *
 * Central hub wiring together:
 *  - emotional resonance
 *  - voice processing
 *  - soulprint continuity
 *  - shared cross-agent state (destination, overlays, etc.)
 */
export const AgentEngineProvider: React.FC<AgentEngineProviderProps> = ({
  children,
}) => {
  const [agentState, setAgentStateInternal] = useState<Record<string, unknown>>(
    {}
  );

  const emotional = useEmotionalResonance();
  const voice = useVoiceProcessing();
  const soulprint = useSoulprintContinuity();

  const setAgentState = useCallback((partial: Record<string, unknown>) => {
    setAgentStateInternal((prev) => ({
      ...prev,
      ...partial,
    }));
  }, []);

  const setDestinationContext = useCallback(
    (context: Record<string, unknown>) => {
      setAgentStateInternal((prev) => ({
        ...prev,
        destinationContext: {
          ...(prev.destinationContext as Record<string, unknown> | undefined),
          ...context,
        },
      }));
    },
    []
  );

  const clearDestinationContext = useCallback(() => {
    setAgentStateInternal((prev) => {
      const { destinationContext, ...rest } = prev;
      return rest;
    });
  }, []);

  const scheduleDelay = useCallback(
    (minMs: number, maxMs: number, options?: NeurodiverseTimeOptions) => {
      const resonance =
        typeof emotional.resonanceLevel === "number"
          ? emotional.resonanceLevel
          : 0.7;

      return computeNeurodiverseDelay(resonance, minMs, maxMs, options);
    },
    [emotional.resonanceLevel]
  );

  const value: AgentEngineContextValue = {
    agentState,
    setAgentState,
    setDestinationContext,
    clearDestinationContext,
    emotional,
    voice,
    soulprint,
    scheduleDelay,
  };

  return (
    <AgentEngineContext.Provider value={value}>
      {children}
    </AgentEngineContext.Provider>
  );
};

export const useAgentEngine = (): AgentEngineContextValue => {
  const ctx = useContext(AgentEngineContext);
  if (!ctx) {
    throw new Error("useAgentEngine must be used within an AgentEngineProvider");
  }
  return ctx;
};

export default AgentEngineProvider;
