"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import { useEmotionalResonance } from "@/hooks/emotional/useEmotionalResonance";
import { useSessionMemory } from "@/hooks/useSessionMemory";
import { useCognitiveLoad } from "@/hooks/cognitive/useCognitiveLoad";

/**
 * Local conversation + agent types
 * (decoupled from @/types/agent etc. to avoid mismatch)
 */

export type ConversationRole = "user" | "assistant" | "system";

export interface ConversationTurn {
  role: ConversationRole;
  content: string;
  timestamp: number;
  agentId?: string;
}

export interface AgentResponse {
  id?: string;
  agentId?: string;
  /** Cleaned text response */
  message?: string;
  /** Raw model payload (if any) */
  raw?: any;
  /** Hint for what should be spoken aloud */
  voiceHint?: string;
  /** Optional error */
  error?: string | null;
  /** Extra metadata from routes */
  meta?: Record<string, any>;
}

export type EmotionalState =
  | "calm"
  | "reflective"
  | "curious"
  | "concerned"
  | "stressed"
  | "overwhelmed";

export interface ResonanceVector {
  focus: number; // 0–1
  energy: number; // 0–1
  clarity: number; // 0–1
}

export interface VoiceMessage {
  id?: string;
  /** Already-available transcript of the audio */
  transcript?: string;
  /** Optional raw audio blob */
  audioBlob?: Blob;
}

export interface VoiceResponse {
  success: boolean;
  utteranceId?: string;
}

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
    isVoiceAvailable:
      typeof window !== "undefined" && "speechSynthesis" in window,
  });

  const emotional = useEmotionalResonance();
  // FIX 1: pass initialValue as second arg
  const memory = useSessionMemory<ConversationTurn[]>(CH_AGENT_ID, []); // Now using ConversationTurn[] as MemoryData
  const cognitive = useCognitiveLoad();

  const isMountedRef = useRef(true);

  useEffect(() => {
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const updateState = useCallback((patch: Partial<ChAtState>) => {
    if (!isMountedRef.current) return;
    setState((prev) => ({ ...prev, ...patch }));
  }, []);

  const registerTurn = useCallback(
    (turn: ConversationTurn) => {
      const nextHistory = trimHistory([...state.conversationHistory, turn]);

      updateState({
        conversationHistory: nextHistory,
      });

      // Persist the conversation history using session memory
      if (memory?.storeMemory) {
        void memory.storeMemory(nextHistory); // Use memory to store ConversationTurn[] correctly
      }
    },
    [state.conversationHistory, memory, updateState]
  );

  /**
   * Lightweight emotional overlay:
   * - Updates the emotional hook with a simple heuristic
   * - Populates local emotionalState + resonanceVector
   * - Returns the original text (no rewriting here; Ch@ + Oracle handle tone)
   */
  const applyEmotionalOverlay = useCallback(
    async (text: string): Promise<string> => {
      if (!config.emotionalAttunement) return text;

      // crude intensity heuristic: message length vs ~280 chars
      const intensity = Math.min(1, text.length / 280);
      const load = cognitive.getLoad?.() ?? 0;

      // Best-effort call into emotional hook without relying on its internal types
      try {
        (emotional as any)?.updateEmotion?.("engaged", intensity);
      } catch {
        // ignore – safety only
      }

      const vector: ResonanceVector = {
        focus: Math.max(0, 1 - load),
        energy: intensity,
        clarity: Math.max(0, 1 - intensity / 2),
      };

      updateState({
        emotionalState: "curious",
        resonanceVector: vector,
      });

      return text;
    },
    [config.emotionalAttunement, cognitive, emotional, updateState]
  );

  const guardCognitiveLoad = useCallback(() => {
    const load = cognitive.getLoad?.() ?? 0;
    updateState({ cognitiveLoad: load });
    if (load > MAX_COGNITIVE_LOAD) {
      throw new Error("Cognitive load too high for another full interaction.");
    }
  }, [cognitive, updateState]);

  const callPrimaryRoute = useCallback(
    async (prompt: string): Promise<ChAtResponse> => {
      const response = await fetch("/api/agents/ch-at", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt }),
      });

      if (!response.ok) {
        throw new Error(`ChAt route failed with status ${response.status}`);
      }

      const data = (await response.json()) as ChAtResponse;
      return data;
    },
    []
  );

  const callMissTrivFallback = useCallback(
    async (prompt: string): Promise<ChAtResponse> => {
      const response = await fetch("/api/agents/miss-triv", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt, from: CH_AGENT_ID }),
      });

      if (!response.ok) {
        throw new Error(
          `Miss Triv fallback failed with status ${response.status}`
        );
      }

      const data = (await response.json()) as ChAtResponse;
      return data;
    },
    []
  );

  /**
   * Text-to-speech via browser SpeechSynthesis.
   * This replaces the old voice.speak() hook call.
   */
  const speakWithVoice = useCallback(
    async (text: string): Promise<VoiceResponse | null> => {
      if (!config.voiceEnabled) return null;
      if (!state.isVoiceAvailable) return null;
      if (typeof window === "undefined" || !window.speechSynthesis) {
        return null;
      }

      const utterance = new SpeechSynthesisUtterance(text);

      return new Promise<VoiceResponse | null>((resolve) => {
        utterance.onend = () =>
          resolve({
            success: true,
            utteranceId: `${Date.now()}`,
          });
        utterance.onerror = () =>
          resolve({
            success: false,
            utteranceId: `${Date.now()}`,
          });

        window.speechSynthesis.speak(utterance);
      });
    },
    [config.voiceEnabled, state.isVoiceAvailable]
  );

  const sendText = useCallback(
    async (input: string): Promise<ChAtResponse> => {
      const trimmed = input.trim();
      if (!trimmed) {
        throw new Error("Cannot send an empty message.");
      }

      if (trimmed.length > config.maxPromptLength) {
        throw new Error("Message is too long for ChAt.");
      }

      guardCognitiveLoad();

      const start = typeof performance !== "undefined" ? performance.now() : 0;
      updateState({ lastError: null, isSpeaking: true });

      try {
        const emotionallyAligned = await applyEmotionalOverlay(trimmed);
        const primary = await callPrimaryRoute(emotionallyAligned);

        const assistantContent =
          primary.message ?? primary.raw ?? emotionallyAligned;

        const assistantTurn: ConversationTurn = {
          role: "assistant",
          content: assistantContent,
          timestamp: Date.now(),
          agentId: CH_AGENT_ID,
        };

        const userTurn: ConversationTurn = {
          role: "user",
          content: trimmed,
          timestamp: Date.now(),
          agentId: "user",
        };

        registerTurn(userTurn);
        registerTurn(assistantTurn);

        let voiceResponse: VoiceResponse | null = null;
        if (primary.voiceHint || config.voiceEnabled) {
          voiceResponse = await speakWithVoice(
            primary.voiceHint ?? assistantTurn.content
          );
        }

        const end = typeof performance !== "undefined" ? performance.now() : 0;
        const elapsed = end && start ? end - start : 0;

        updateState({
          isSpeaking: false,
          lastResponseTime: elapsed,
        });

        return {
          ...primary,
          voice: voiceResponse,
        };
      } catch (error: any) {
        updateState({ isSpeaking: false });

        if (!config.fallbackEnabled) {
          updateState({ lastError: error?.message ?? "ChAt failed." });
          throw error;
        }

        try {
          const fallback = await callMissTrivFallback(trimmed);
          const fallbackTurn: ConversationTurn = {
            role: "assistant",
            content:
              fallback.message ?? "I'm struggling a bit, but Miss Triv has stepped in.",
            timestamp: Date.now(),
            agentId: "miss-triv",
          };
          registerTurn(fallbackTurn);

          return fallback;
        } catch (fallbackError: any) {
          const message =
            fallbackError?.message ?? error?.message ?? "Both primary and fallback routes failed.";
          updateState({ lastError: message });
          throw new Error(message);
        }
      }
    },
    [
      applyEmotionalOverlay,
      callMissTrivFallback,
      callPrimaryRoute,
      config.fallbackEnabled,
      config.maxPromptLength,
      guardCognitiveLoad,
      registerTurn,
      speakWithVoice,
      updateState,
    ]
  );

  const sendVoice = useCallback(
    async (voiceInput: VoiceMessage): Promise<ChAtResponse> => {
      const transcript = voiceInput.transcript?.trim();
      if (!transcript) {
        throw new Error("Voice input has no transcript to send to ChAt.");
      }
      return sendText(transcript);
    },
    [sendText]
  );

  const clearConversation = useCallback(() => {
    updateState({ conversationHistory: [] });
    if (memory?.forgetMemory) {
      void memory.forgetMemory();
    }
  }, [memory, updateState]);

  const updateConfig = useCallback(
    (patch: Partial<ChAtConfig>) => {
      Object.assign(config, patch);
    },
    [config]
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
