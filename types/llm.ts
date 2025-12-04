// types/llm.ts
//
// LLM routing + prompt types.
// Used by:
// - agents (Ch@, Oracle, Troll, etc.)
// - LLM router services
// - prompt compiler / history manager

export type LLMProvider = 'deepseek' | 'openai' | 'anthropic' | 'local' | 'mock';

export type LLMModelId =
  | 'deepseek-chat'
  | 'deepseek-reasoner'
  | 'gpt-4o'
  | 'gpt-4.1-mini'
  | 'claude-3.5-sonnet'
  | 'local-mistral'
  | (string & {});

export type LLMRole = 'system' | 'user' | 'assistant' | 'tool';

export interface LLMMessage {
  id?: string;
  role: LLMRole;
  content: string;
  name?: string;
  tool_call_id?: string;
}

/**
 * Tool call payloads, used for JSON-serialised tool invocations.
 */
export interface LLMToolCall {
  id: string;
  type: 'function';
  function: {
    name: string;
    arguments: string; // raw JSON string
  };
}

export interface LLMToolDefinition {
  name: string;
  description?: string;
  parameters: Record<string, unknown>; // JSON schema
}

/**
 * Route configuration for a given agent or feature.
 */
export interface LLMRouteConfig {
  provider: LLMProvider;
  model: LLMModelId;
  maxTokens?: number;
  temperature?: number;
  topP?: number;
  presencePenalty?: number;
  frequencyPenalty?: number;
  /**
   * Optional system prompt prefix injected before agent-specific
   * system instructions.
   */
  systemPrefix?: string;
  /**
   * Optional tools available on this route.
   */
  tools?: LLMToolDefinition[];
  /**
   * Hard timeout in milliseconds for the upstream call.
   */
  timeoutMs?: number;
}

/**
 * Canonical request shape we send to the router layer.
 */
export interface LLMRequest {
  route: LLMRouteConfig;
  messages: LLMMessage[];
  tools?: LLMToolDefinition[];
  toolChoice?:
    | 'auto'
    | 'none'
    | {
        type: 'function';
        function: { name: string };
      };
  /**
   * Optional trace id for logging / soulprint correlation.
   */
  traceId?: string;
  /**
   * Arbitrary metadata that will not be sent to the provider,
   * but can be used by logging or middleware.
   */
  contextMeta?: Record<string, unknown>;
}

/**
 * Normalised response shape from the router layer back to agents.
 */
export interface LLMChoice {
  index: number;
  message: LLMMessage;
  finishReason:
    | 'stop'
    | 'length'
    | 'tool_calls'
    | 'content_filter'
    | 'error'
    | (string & {});
  toolCalls?: LLMToolCall[];
}

export interface LLMUsage {
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
  costEstimate?: number; // in chosen currency
}

export interface LLMResponse {
  id: string;
  created: number;
  provider: LLMProvider;
  model: LLMModelId;
  choices: LLMChoice[];
  usage?: LLMUsage;
  rawProviderResponse?: unknown;
}

/**
 * Error object used for router-level failures (not tool-level).
 */
export interface LLMError {
  code:
    | 'timeout'
    | 'rate_limited'
    | 'provider_unavailable'
    | 'invalid_request'
    | 'auth_error'
    | 'unknown';
  message: string;
  provider?: LLMProvider;
  model?: LLMModelId;
  statusCode?: number;
  retryAfterMs?: number;
  meta?: Record<string, unknown>;
}
