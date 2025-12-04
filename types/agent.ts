// types/agents.ts

/**
 * Agent types
 *
 * Shared structural types used by:
 * - Agent components (Ch@, Ms Trav-Elle, CARTA, Cart-Elle, Oracle, Troll, etc.)
 * - Agent routing / orchestration
 * - Soulprint and resonance layers
 *
 * Types here are intentionally permissive: they define a consistent shape
 * without over-constraining which agents can exist.
 */

// High-level “kind” of agent
export type AgentKind =
  | 'guide' // travel guide / concierge
  | 'guardian' // safety / fail-safe
  | 'analyst' // data, planning, optimisation
  | 'companion' // chat, social layer
  | 'system' // low-level infra agents
  | 'network' // Conn-i, Gable, etc.
  | 'ritual' // Hotboxes, Vaults, etc.
  | 'custom';

// Canon slugs for the main HolidayGo2 public agents.
// These are hints, not constraints – callers may still use arbitrary strings.
export type CoreAgentSlug =
  | 'ch-at'
  | 'ms-trav-elle'
  | 'carta'
  | 'cart-elle'
  | 'oracle'
  | 'troll'
  | 'dogsBod-i'
  | 'heal'
  | 'captain-failsafe';

export type AgentSlug = CoreAgentSlug | string;

export type AgentStatus = 'idle' | 'ready' | 'busy' | 'offline' | 'error';

export interface AgentIdentity {
  slug: AgentSlug;
  displayName: string;
  title?: string;
  kind: AgentKind;
  // Optional canonical human-readable description
  description?: string;
}

/**
 * How “present” an agent currently is in the mesh / UI.
 */
export interface AgentPresence {
  isActive: boolean;
  status: AgentStatus;
  lastSeenAt?: string;
  channel?: 'web' | 'mobile' | 'server' | 'system';
}

/**
 * Personality & behavioural hints for an agent.
 */
export interface AgentPersona {
  tone: 'warm' | 'direct' | 'playful' | 'formal' | 'clinical' | string;
  strengths: string[];
  limitations?: string[];
  defaultGreeting?: string;
  defaultFarewell?: string;
}

/**
 * Canonical agent definition record used by registries / router.
 */
export interface AgentDefinition {
  id: string;
  identity: AgentIdentity;
  persona: AgentPersona;
  presence?: AgentPresence;
  tags?: string[];
  metadata?: Record<string, unknown>;
}

/**
 * Lightweight context passed into agent invocations.
 */
export interface AgentInteractionContext {
  traceId: string;
  userId?: string;
  sessionId?: string;
  // Optional emotional state hooks into the soulprint layer
  emotionalState?: string;
  resonanceLevel?: number;
  source?: string; // e.g. 'itinerary-page', 'profile-dashboard'
}

/**
 * Common shape for a message routed through an agent.
 */
export interface AgentMessage {
  id: string;
  agentSlug: AgentSlug;
  role: 'user' | 'agent' | 'system';
  content: string;
  createdAt: string;
  context?: AgentInteractionContext;
}

/**
 * Registry shape for keeping a set of known agents keyed by slug.
 */
export type AgentRegistry = Record<AgentSlug, AgentDefinition>;
