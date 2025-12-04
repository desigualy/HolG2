import { createContext } from "react";

// Local structural types decoupled from '@/types/agent'

export type AgentType = string;

export interface BaseAgent {
  id: string;
  name: string;
  status?: string;
  lastActivity?: string;
  messageCount?: number;
  metadata?: Record<string, unknown>;
  // Allow extensions without breaking structural typing
  [key: string]: unknown;
}

export type EmotionState =
  | "calm"
  | "curious"
  | "engaged"
  | "stressed"
  | "overwhelmed"
  | (string & {});

export type ResonanceLevel =
  | "low"
  | "medium"
  | "high"
  | "alpha"
  | "beta"
  | "gamma"
  | (string & {});

export interface AgentEvent {
  type: string;
  agentType?: AgentType;
  agentId?: string;
  payload?: unknown;
}

export interface AgentContextValue {
  activeAgents: Partial<Record<AgentType, BaseAgent>>;
  emotionalState: EmotionState;
  resonanceLevel: ResonanceLevel;
  dispatchEvent: (event: AgentEvent) => void;
  getAgentState: <T extends BaseAgent>(type: AgentType) => T | undefined;
}

export const AgentContext = createContext<AgentContextValue>({
  activeAgents: {},
  emotionalState: "calm",
  resonanceLevel: "alpha",
  dispatchEvent: () => {},
  getAgentState: () => undefined,
});
