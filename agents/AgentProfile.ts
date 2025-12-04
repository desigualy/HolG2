// agents/AgentProfile.ts
//
// Canonical registry of Pantheon / LovDev agents.
// Pure data + a couple of safe lookup helpers.

export type AgentId =
  | 'ch@'
  | 'ms-trav-elle'
  | 'cart-elle'
  | 'dogs-bod-i'
  | 'oracle'
  | 'troll'
  | 'miss-triv'
  | 'he@l';

export type AgentRole =
  | 'conversation'
  | 'navigation'
  | 'healing'
  | 'diagnostics'
  | 'moderation'
  | 'forecast'
  | 'admin';

export interface AgentProfile {
  id: AgentId;
  name: string;
  shortName: string;
  description: string;
  roles: AgentRole[];
  /**
   * Higher = agent is consulted earlier in arbitration.
   * 1–100, where 100 is top priority.
   */
  priority: number;
  /** Route segments or feature flags where this agent is active. */
  scopes: string[];
  /** Optional model hint for routing (DeepSeek, etc.). */
  modelHint?: string;
  /** Tag-style meta for UI and analytics. */
  tags: string[];
  enabled: boolean;
}

const profiles: Record<AgentId, AgentProfile> = {
  'ch@': {
    id: 'ch@',
    name: 'Ch@',
    shortName: 'Ch@',
    description:
      'Primary conversational router and travel companion. Handles fast Q&A and hands off deeper tasks to specialists.',
    roles: ['conversation', 'navigation', 'forecast'],
    priority: 90,
    scopes: ['/home', '/search', '/forum', '/holiday'],
    modelHint: 'deepseek-chat',
    tags: ['frontline', 'voice-first', 'travel'],
    enabled: true,
  },
  'ms-trav-elle': {
    id: 'ms-trav-elle',
    name: 'Ms Trav-Elle',
    shortName: 'Trav-Elle',
    description:
      'Itinerary architect and emotional travel planner. Optimises trips around real-world constraints and emotional load.',
    roles: ['navigation', 'forecast'],
    priority: 85,
    scopes: ['/itinerary', '/packages', '/profile'],
    modelHint: 'deepseek-chat',
    tags: ['itinerary', 'planning', 'context'],
    enabled: true,
  },
  'cart-elle': {
    id: 'cart-elle',
    name: 'Cart-Elle',
    shortName: 'Cart-Elle',
    description:
      'Narrative cartographer. Maps story, sentiment and resonance across trips and forum conversations.',
    roles: ['forecast'],
    priority: 70,
    scopes: ['/forum', '/archive', '/analytics'],
    modelHint: 'deepseek-chat',
    tags: ['sentiment', 'map', 'resonance'],
    enabled: true,
  },
  'dogs-bod-i': {
    id: 'dogs-bod-i',
    name: 'DogsBod-i',
    shortName: 'DogsBod',
    description:
      'Ground crew for everything that breaks. Collates errors, suggests fixes and keeps the mesh honest.',
    roles: ['diagnostics', 'admin'],
    priority: 95,
    scopes: ['/admin', '/status', '/debug', '/offline'],
    tags: ['stability', 'recovery', 'ops'],
    enabled: true,
  },
  oracle: {
    id: 'oracle',
    name: 'Oracle',
    shortName: 'Oracle',
    description:
      'Long-horizon reasoning, risk surfacing and “are you sure” questions. Slower, deeper, more careful.',
    roles: ['conversation', 'moderation', 'admin'],
    priority: 92,
    scopes: ['/oracle', '/admin', '/risk'],
    modelHint: 'deepseek-chat',
    tags: ['foresight', 'risk', 'caution'],
    enabled: true,
  },
  troll: {
    id: 'troll',
    name: 'Troll',
    shortName: 'Troll',
    description:
      'Community disruption watchdog. Tracks patterns of abuse, brigading and bad-faith engagement.',
    roles: ['moderation', 'diagnostics'],
    priority: 88,
    scopes: ['/forum', '/community', '/reports'],
    tags: ['anti-abuse', 'patterns', 'community'],
    enabled: true,
  },
  'miss-triv': {
    id: 'miss-triv',
    name: 'Miss Triv',
    shortName: 'Miss Triv',
    description:
      'Micro-hints, nudges and “you missed a bit” support for stuck users without overwhelming them.',
    roles: ['conversation'],
    priority: 60,
    scopes: ['/onboarding', '/wizard', '/forms'],
    tags: ['help', 'hints', 'microcopy'],
    enabled: true,
  },
  'he@l': {
    id: 'he@l',
    name: 'He@l',
    shortName: 'He@l',
    description:
      'Wellbeing sentinel. Flags overload, suggests breaks, and watches for dangerous language.',
    roles: ['healing', 'moderation'],
    priority: 93,
    scopes: ['/forum', '/chat', '/profile'],
    tags: ['safety', 'wellbeing', 'risk'],
    enabled: true,
  },
};

export const getAgentProfile = (id: AgentId): AgentProfile | null => {
  return profiles[id] ?? null;
};

export const listAgentProfiles = (onlyEnabled = true): AgentProfile[] => {
  const all = Object.values(profiles);
  return onlyEnabled ? all.filter((p) => p.enabled) : all;
};

export const findAgentsForScope = (path: string): AgentProfile[] => {
  const cleanPath = path || '/';
  const all = listAgentProfiles(true);
  return all.filter((p) => p.scopes.some((scope) => cleanPath.startsWith(scope)));
};
