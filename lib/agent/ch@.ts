export type AgentId =
  | 'ch@'
  | 'msTravElle'
  | 'oracle';

export interface AgentInvocationContext {
  projectId?: string;
  userId?: string;
  timestamp?: string;
}

export interface AgentRequest {
  id: string;
  agent: AgentId;
  input: string;
  context?: AgentInvocationContext;
}

export interface AgentResponse {
  id: string;
  agent: AgentId;
  output: string;
  meta?: Record<string, unknown>;
}

export type AgentHandler = (req: AgentRequest) => Promise<AgentResponse>;

/**
 * Lightweight Ch@ adapter – this does not call DeepSeek directly,
 * but shapes the request/response contract for upstream routing.
 */
export const chAgentId: AgentId = 'ch@';

export async function handleChRequest(
  req: AgentRequest,
): Promise<AgentResponse> {
  // Pass-through behaviour – real LLM call happens in the route layer.
  return {
    id: req.id,
    agent: chAgentId,
    output: req.input,
    meta: {
      echo: true,
      routedAt: new Date().toISOString(),
    },
  };
}
