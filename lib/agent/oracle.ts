// lib/agents/oracle.ts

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

export const oracleId: AgentId = 'oracle';

/**
 * Oracle adapter – shapes the contract for question/answer flows.
 */
export async function handleOracleRequest(
  req: AgentRequest,
): Promise<AgentResponse> {
  return {
    id: req.id,
    agent: oracleId,
    output: req.input,
    meta: {
      mode: 'oracle',
      routedAt: new Date().toISOString(),
    },
  };
}

/**
 * Triggers an Oracle resonance event.
 *
 * This is a thin adapter used by offline-mode flows to notify the Oracle
 * via the existing API endpoint. It is safe to call from both server and
 * client environments.
 */
export async function triggerOracleResonance(
  event: string,
  resonance: number
): Promise<void> {
  try {
    await fetch('/api/oracle/resonance/trigger', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ event, resonance }),
    });
  } catch (error) {
    console.error('Failed to trigger oracle resonance', error);
  }
}
