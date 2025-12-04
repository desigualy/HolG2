// types/conversation.ts

/**
 * A single conversational turn between user and agent.
 *
 * This structure is used throughout the memory, logging,
 * and emotional coherence systems.
 */
export interface ConversationTurn {
  /** Who produced the message */
  role: 'user' | 'assistant' | 'system';

  /** Raw content of the message */
  content: string;

  /** Timestamp in ms */
  timestamp: number;

  /** Optional emotional resonance score (0–1) */
  resonance?: number;

  /** Optional metadata map */
  meta?: Record<string, any>;
}

export type type_ConversationTurn = ConversationTurn;
