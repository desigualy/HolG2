export type CanonicalAgentId =
  | 'ch@'
  | 'msTrav-Elle'
  | 'Oracle'
  | 'Cart-Elle'
  | 'DogsBod-i'
  | 'Miss Triv'
  | 'Dreamweaver';

export interface AgentMeta {
  id: CanonicalAgentId;
  key: string;
  title: string;
  description: string;
  category: 'core' | 'support' | 'safety' | 'dev';
}

const registry: AgentMeta[] = [
  {
    id: 'ch@',
    key: 'chAt',
    title: 'Ch@',
    description: 'Primary build companion and route orchestrator.',
    category: 'core',
  },
  {
    id: 'msTrav-Elle',
    key: 'msTravElle',
    title: 'Ms Trav‑Elle',
    description: 'Journey-first travel guide and itinerary navigator.',
    category: 'core',
  },
  {
    id: 'Oracle',
    key: 'oracle',
    title: 'Oracle',
    description: 'Grounded reasoning and decision-support agent.',
    category: 'core',
  },
  {
    id: 'Cart-Elle',
    key: 'cartElle',
    title: 'Cart‑Elle',
    description: 'Emotion-aware cart and checkout flow.',
    category: 'support',
  },
  {
    id: 'DogsBod-i',
    key: 'dogsBodi',
    title: 'DogsBod‑i',
    description: 'Diagnostics, health checks and triage.',
    category: 'safety',
  },
  {
    id: 'Miss Triv',
    key: 'missTriv',
    title: 'Miss Triv',
    description: 'Hint engine and micro‑explanations.',
    category: 'support',
  },
  {
    id: 'Dreamweaver',
    key: 'dreamweaver',
    title: 'Dreamweaver',
    description: 'Long‑horizon scenario weaving and prototypes.',
    category: 'dev',
  },
];

export function listAgents(): AgentMeta[] {
  return registry;
}

export function getAgentByKey(key: string): AgentMeta | undefined {
  return registry.find((a) => a.key === key);
}
