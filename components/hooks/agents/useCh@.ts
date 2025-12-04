"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import { useEmotionalResonance } from "@/hooks/emotional/useEmotionalResonance";
import { useVoiceProcessing } from "@/hooks/voice/useVoiceProcessing";
import { useSessionMemory } from "@/hooks/useSessionMemory";
import { useCognitiveLoad } from "@/hooks/cognitive/useCognitiveLoad";
import type { EmotionalState, ResonanceVector } from "@/types/emotional";
import type { VoiceMessage, VoiceResponse } from "@/types/voice";
import type { AgentResponse, ConversationTurn } from "@/types/agent";

export interface ChAtConfig {
  voiceEnabled: boolean;
  emotionalAttunement: boolean;
  responseDelay: number;
  maxPromptLength: number;
  fallbackEnabled: boolean;
}

export interface ChAtState {
  conversationHistory: ConversationTurn[];
  isListening: boolean;
  isSpeaking: boolean;
  lastError: string | null;
  lastResponseTime: number | null;
  emotionalState: EmotionalState | null;
  resonanceVector: ResonanceVector | null;
  cognitiveLoad: number;
  isVoiceAvailable: boolean;
}

export interface ChAtResponse extends AgentResponse {
  voice?: VoiceResponse | null;
}

const DEFAULT_CONFIG: ChAtConfig = {
  voiceEnabled: true,
  emotionalAttunement: true,
  responseDelay: 900,
  maxPromptLength: 500,
  fallbackEnabled: true,
};

const MAX_CONVERSATION_HISTORY = 20;
const MAX_COGNITIVE_LOAD = 0.8;
const CH_AGENT_ID = "ch@";

function trimHistory(history: ConversationTurn[]): ConversationTurn[] {
  if (history.length <= MAX_CONVERSATION_HISTORY) return history;
  return history.slice(history.length - MAX_CONVERSATION_HISTORY);
}

/**
 * Primary Ch@ agent hook.
 *
 * This version is aligned with the current emotional / voice / memory hooks:
 * - useEmotionalResonance (no analyse/applyTone helpers, uses applyResonance instead)
 * - useVoiceProcessing (no speak/transcribe helpers, uses processVoice)
 * - useSessionMemory (keyed, Record-like MemoryData with storeMemory/forgetMemory)
 * - useCognitiveLoad (currentLoad + loadState)
 */
export const useChAt = (initialConfig: Partial<ChAtConfig> = {}) => {
  const config: ChAtConfig = { ...DEFAULT_CONFIG, ...initialConfig };

  const [state, setState] = useState<ChAtState>({
    conversationHistory: [],
    isListening: false,
    isSpeaking: false,
    lastError: null,
    lastResponseTime: null,
    emotionalState: null,
    resonanceVector: null,
    cognitiveLoad: 0,
    isVoiceAvailable: typeof window !== "undefined" && "speechSynthesis" in window,
  });

  const emotional = useEmotionalResonance() as any;
  const voice = useVoiceProcessing() as any;
  const cognitive = useCognitiveLoad() as any;

  // Session memory is keyed and typed as a simple wrapper around history
  const {
    memory,
    storeMemory,
    forgetMemory,
  } = useSessionMemory<{ history: ConversationTurn[] }>("ch-at/history", {
    history: [],
  });

  const isMountedRef = useRef(true);

  useEffect(() => {
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const updateState = useCallback((patch: Partial<ChAtState>) => {
    if (!isMountedRef.current) return;
    setState(prev => ({ ...prev, ...patch }));
  }, []);

  const getCognitiveLoad = useCallback((): number => {
    if (cognitive && typeof cognitive.currentLoad === "function") {
      return cognitive.currentLoad();
    }
    if (cognitive && cognitive.loadState && typeof cognitive.loadState.percentage === "number") {
      return cognitive.loadState.percentage / 100;
    }
    return state.cognitiveLoad / 100;
  }, [cognitive, state.cognitiveLoad]);

  const registerTurn = useCallback(
    (turn: ConversationTurn) => {
      setState(prev => {
        const history = trimHistory([...prev.conversationHistory, turn]);

        // Persist into session memory as a single object
        if (typeof storeMemory === "function") {
          void storeMemory({ history });
        }

        return {
          ...prev,
          conversationHistory: history,
        };
      });
    },
    [storeMemory],
  );

  const callPrimaryRoute = useCallback(
    async (prompt: string): Promise<ChAtResponse> => {
      const response = await fetch("/api/agents/ch-at", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt,
          history: memory?.history ?? [],
          agentId: CH_AGENT_ID,
        }),
      });

      if (!response.ok) {
        throw new Error(`Ch@ primary route failed with status ${response.status}`);
      }

      const data = (await response.json()) as ChAtResponse;
      return data;
    },
    [memory],
  );

  const callMissTrivFallback = useCallback(
    async (prompt: string): Promise<ChAtResponse> => {
      const response = await fetch("/api/agents/miss-triv", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt, from: CH_AGENT_ID }),
      });

      if (!response.ok) {
        throw new Error(`Miss Triv fallback failed with status ${response.status}`);
      }

      const data = (await response.json()) as ChAtResponse;
      return data;
    },
    [],
  );

  const emotionallyAlignText = useCallback(
    (text: string): string => {
      if (!config.emotionalAttunement || !emotional) return text;

      try {
        // applyResonance(payload, tone) is the compatibility hook
        if (typeof emotional.applyResonance === "function") {
          const tone =
            typeof emotional.oracleTone === "string"
              ? emotional.oracleTone
              : "neutral";
          return emotional.applyResonance(text, tone);
        }
        return text;
      } catch {
        return text;
      }
    },
    [config.emotionalAttunement, emotional],
  );

  const sendText = useCallback(
    async (prompt: string): Promise<ChAtResponse> => {
      const trimmed = prompt.trim();
      if (!trimmed) {
        throw new Error("Ch@ cannot respond to an empty message.");
      }

      // Enforce max length
      const clipped =
        trimmed.length > config.maxPromptLength
          ? trimmed.slice(0, config.maxPromptLength)
          : trimmed;

      // Cognitive load gate
      const load = getCognitiveLoad();
      updateState({ cognitiveLoad: load * 100 });

      if (load > MAX_COGNITIVE_LOAD) {
        if (cognitive && typeof cognitive.registerCognitiveEvent === "function") {
          cognitive.registerCognitiveEvent("overload_block", { load });
        }
        throw new Error("Cognitive load too high for another message.");
      }

      // Register user turn
      const userTurn: ConversationTurn = {
        id: `user-${Date.now()}`,
        role: "user",
        content: clipped,
        createdAt: new Date().toISOString(),
      };
      registerTurn(userTurn);

      // Emotional alignment
      const emotionallyAligned = emotionallyAlignText(clipped);

      try {
        const startedAt = typeof performance !== "undefined" ? performance.now() : Date.now();
        const primary = await callPrimaryRoute(emotionallyAligned);

        const agentTurn: ConversationTurn = {
          id: primary.id || `agent-${Date.now()}`,
          role: "agent",
          agentId: primary.agentId ?? CH_AGENT_ID,
          content: primary.content,
          createdAt: primary.createdAt ?? new Date().toISOString(),
        };

        // Respect configured response delay for a more human cadence
        if (config.responseDelay > 0 && typeof performance !== "undefined") {
          const elapsed = performance.now() - startedAt;
          const remaining = config.responseDelay - elapsed;
          if (remaining > 0) {
            await new Promise(resolve => setTimeout(resolve, remaining));
          }
        }

        registerTurn(agentTurn);

        updateState({
          lastError: null,
          lastResponseTime: Date.now(),
          emotionalState: emotional?.emotionalState ?? null,
          resonanceVector: (emotional?.resonanceVector as ResonanceVector) ?? null,
        });

        return primary;
      } catch (error: any) {
        // Primary failed → optional Miss Triv fallback
        if (!config.fallbackEnabled) {
          const message =
            typeof error?.message === "string"
              ? error.message
              : "Primary route failed.";
          updateState({ lastError: message });
          throw error;
        }

        try {
          const fallback = await callMissTrivFallback(emotionallyAligned);

          const fallbackTurn: ConversationTurn = {
            id: fallback.id || `agent-fallback-${Date.now()}`,
            role: "agent",
            agentId: fallback.agentId ?? "miss-triv",
            content:
              fallback.content ||
              "Ch@ is struggling a bit, but Miss Triv has stepped in.",
            createdAt: fallback.createdAt ?? new Date().toISOString(),
          };

          registerTurn(fallbackTurn);

          updateState({
            lastError: null,
            lastResponseTime: Date.now(),
          });

          return fallback;
        } catch (fallbackError: any) {
          const message =
            typeof fallbackError?.message === "string"
              ? fallbackError.message
              : "Both primary and fallback routes failed.";
          updateState({ lastError: message });
          throw fallbackError;
        }
      }
    },
    [
      callPrimaryRoute,
      callMissTrivFallback,
      cognitive,
      config.fallbackEnabled,
      config.maxPromptLength,
      config.responseDelay,
      emotionallyAlignText,
      emotional,
      getCognitiveLoad,
      registerTurn,
      updateState,
    ],
  );

  const sendVoice = useCallback(
    async (voiceMessage: VoiceMessage): Promise<ChAtResponse> => {
      // Minimal, but type-safe: use transcript/text from the message
      const transcript =
        (voiceMessage as any).transcript ?? (voiceMessage as any).text;

      if (typeof transcript !== "string" || !transcript.trim()) {
        // Fall back to a gentle generic prompt
        return sendText("[voice message received, but could not be transcribed]");
      }

      return sendText(transcript);
    },
    [sendText],
  );

  const clearConversation = useCallback(() => {
    setState(prev => ({
      ...prev,
      conversationHistory: [],
      lastError: null,
      lastResponseTime: null,
    }));

    if (typeof forgetMemory === "function") {
      void forgetMemory();
    }

    if (typeof storeMemory === "function") {
      void storeMemory({ history: [] });
    }
  }, [forgetMemory, storeMemory]);

  const updateConfig = useCallback(
    (patch: Partial<ChAtConfig>) => {
      Object.assign(config, patch);
    },
    [config],
  );

  return {
    state,
    sendText,
    sendVoice,
    clearConversation,
    updateConfig,
  };
};

export default useChAt;
