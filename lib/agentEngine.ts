export type AgentId =
  | 'ch@'
  | 'msTravElle'
  | 'oracle'
  | 'cartElle'
  | 'dogsBod-i'
  | 'missTriv'
  | 'dreamweaver';

export interface AgentContext {
  userId?: string;
  projectId?: string;
  source?: string;
}

export interface AgentRequest {
  id: string;
  agent: AgentId;
  input: string;
  context?: AgentContext;
}

export interface AgentResponse {
  id: string;
  agent: AgentId;
  output: string;
  meta?: Record<string, unknown>;
}

export type AgentHandler = (req: AgentRequest) => Promise<AgentResponse>;

export class AgentEngine {
  private handlers = new Map<AgentId, AgentHandler>();

  register(agent: AgentId, handler: AgentHandler) {
    this.handlers.set(agent, handler);
  }

  has(agent: AgentId): boolean {
    return this.handlers.has(agent);
  }

  async dispatch(req: AgentRequest): Promise<AgentResponse> {
    const handler = this.handlers.get(req.agent);
    if (!handler) {
      throw new Error(`No handler registered for agent: ${req.agent}`);
    }
    return handler(req);
  }
}
