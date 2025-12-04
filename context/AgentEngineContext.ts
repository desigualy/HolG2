// context/AgentEngineContext.ts
//
// Central coordination layer for invoking Pantheon agents from
// React components. This keeps the surface area small and lets
// us evolve the internals without touching every caller.

'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useState,
  type ReactNode,
} from 'react';

export type AgentName =
  | 'Ch@'
  | 'Ms Trav-Elle'
  | 'CARTA'
  | 'Cart-Elle'
  | 'Oracle'
  | 'Troll'
  | string;

export interface AgentInvocationRequest {
  agent: AgentName;
  message: string;
  metadata?: Record<string, unknown>;
}

export interface AgentInvocationResult {
  agent: AgentName;
  message: string;
  ok: boolean;
  data?: unknown;
  error?: string;
  occurredAt: string; // ISO timestamp
}

export interface AgentEngineContextType {
  isProcessing: boolean;
  lastAgent: AgentName | null;
  lastResult: AgentInvocationResult | null;
  invokeAgent: (
    request: AgentInvocationRequest,
  ) => Promise<AgentInvocationResult>;
}

const defaultResult: AgentInvocationResult = {
  agent: '',
  message: '',
  ok: false,
  error: 'Agent engine not initialised.',
  data: undefined,
  occurredAt: new Date(0).toISOString(),
};

const AgentEngineContext = createContext<AgentEngineContextType>({
  isProcessing: false,
  lastAgent: null,
  lastResult: defaultResult,
  invokeAgent: async () => defaultResult,
});

export const AgentEngineProvider: React.FC<{
  children: ReactNode;
}> = ({ children }) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [lastAgent, setLastAgent] = useState<AgentName | null>(null);
  const [lastResult, setLastResult] =
    useState<AgentInvocationResult | null>(null);

  const invokeAgent = useCallback(
    async (
      request: AgentInvocationRequest,
    ): Promise<AgentInvocationResult> => {
      const occurredAt = new Date().toISOString();
      const agent = request.agent;
      const message = request.message;

      setIsProcessing(true);
      setLastAgent(agent);

      try {
        // At this stage of the build we do not hard-wire any agent
        // transports here. This function is deliberately honest:
        // agents that have not yet been wired will return a clear,
        // explicit error instead of fake or simulated data.
        const result: AgentInvocationResult = {
          agent,
          message,
          ok: false,
          error: `Agent "${agent}" is not available in this build.`,
          data: {
            metadata: request.metadata ?? {},
          },
          occurredAt,
        };

        setLastResult(result);
        return result;
      } finally {
        setIsProcessing(false);
      }
    },
    [],
  );

  const value: AgentEngineContextType = {
    isProcessing,
    lastAgent,
    lastResult,
    invokeAgent,
  };

  return React.createElement(
    AgentEngineContext.Provider,
    { value },
    children,
  );
};

export const useAgentEngine = (): AgentEngineContextType =>
  useContext(AgentEngineContext);

export { AgentEngineContext };

export default AgentEngineProvider;
