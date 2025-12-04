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

export const msTravElleId: AgentId = 'msTravElle';

/**
 * Ms Trav‑Elle focuses on travel context – here we simply tag
 * the request for the higher-level routing layer.
 */
export async function handleMsTravElleRequest(
  req: AgentRequest,
): Promise<AgentResponse> {
  return {
    id: req.id,
    agent: msTravElleId,
    output: req.input,
    meta: {
      domain: 'travel',
      routedAt: new Date().toISOString(),
    },
  };
}
