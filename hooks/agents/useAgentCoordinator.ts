// hooks/agents/useAgentCoordinator.ts
'use client';

import { useCallback, useMemo } from 'react';
import {
  useAgentEngine,
  type AgentEngineContextValue,
} from '@/context/AgentEngine';

/**
 * High-level wrapper around the core AgentEngine.
 *
 * The intention here is to give feature code a stable, ergonomic surface
 * to talk to Ch@, CARTA, Cart-Elle, Ms Trav-Elle, etc, without having to
 * know about the full AgentEngineContextValue shape.
 */

export interface AgentRequestPayload {
  intent: string;
  message: string;
  meta?: Record<string, unknown>;
}

export interface AgentCoordinator {
  engine: AgentEngineContextValue;

  /**
   * Convenience accessor for the shared agent state.
   */
  agentState: AgentEngineContextValue['agentState'];

  /**
   * Update the shared agent state.
   */
  setAgentState: AgentEngineContextValue['setAgentState'];

  /**
   * Route context for destination overlays (CARTA / Cart-Elle / Ms Trav-Elle).
   */
  setDestinationContext: AgentEngineContextValue['setDestinationContext'];
  clearDestinationContext: AgentEngineContextValue['clearDestinationContext'];

  /**
   * Pass-through access to emotional / voice / soulprint engines.
   */
  emotional: AgentEngineContextValue['emotional'];
  voice: AgentEngineContextValue['voice'];
  soulprint: AgentEngineContextValue['soulprint'];

  /**
   * High-level helper to lodge a request with a particular agent.
   *
   * For now this is a structural convenience wrapper around setAgentState;
   * more sophisticated routing can be layered on top without changing
   * upstream callers.
   */
  requestAgent: (agentId: string, payload: AgentRequestPayload) => void;
}

export const useAgentCoordinator = (): AgentCoordinator => {
  const engine = useAgentEngine();

  const requestAgent = useCallback(
    (agentId: string, payload: AgentRequestPayload) => {
      engine.setAgentState((prev) => {
        const now = Date.now();

        const existingMessages = Array.isArray(prev.messages)
          ? prev.messages
          : [];

        const nextMessages = [
          ...existingMessages,
          {
            id: `${agentId}:${now}`,
            agentId,
            role: 'user',
            content: payload.message,
            timestamp: now,
            meta: payload.meta ?? {},
          },
        ];

        return {
          ...prev,
          lastUpdated: now,
          lastQuery: payload.intent,
          messages: nextMessages,
        };
      });
    },
    [engine],
  );

  return useMemo<AgentCoordinator>(
    () => ({
      engine,
      agentState: engine.agentState,
      setAgentState: engine.setAgentState,
      setDestinationContext: engine.setDestinationContext,
      clearDestinationContext: engine.clearDestinationContext,
      emotional: engine.emotional,
      voice: engine.voice,
      soulprint: engine.soulprint,
      requestAgent,
    }),
    [engine, requestAgent],
  );
};

export default useAgentCoordinator;
