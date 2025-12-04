// agents/agentFactory.ts
// Central registry + factory for all front-end agents.

import type { ComponentType } from 'react';

import CARTA from './CARTA';
import CartElle from './CartElle';
import ChAt from './Ch@';
import DogsBodi from './DogsBod-i';
import Heal from './He@l';
import MissTriv from './MissTriv';
import MsTravElle from './MsTravElle';
// Future agents (uncomment + import when ready):
// import Oracle from './Oracle';
// import Troll from './Troll';
// import CaptainFailSafe from './CaptainFailSafe';

export type AgentId =
  | 'CARTA'
  | 'CartElle'
  | 'Ch@'
  | 'DogsBod-i'
  | 'He@l'
  | 'MissTriv'
  | 'MsTravElle';
// | 'Oracle'
// | 'Troll'
// | 'CaptainFailSafe';

export interface AgentDefinition {
  id: AgentId;
  label: string;
  description: string;
  component: ComponentType<any>;
  category: 'routing' | 'overlay' | 'chat' | 'recovery' | 'healing' | 'guardian';
  enabledByDefault: boolean;
}

/**
 * Canon agent registry.
 */
export const agentRegistry: Record<AgentId, AgentDefinition> = {
  CARTA: {
    id: 'CARTA',
    label: 'CARTA',
    description: 'Route-aware mapper that anchors journeys to real-world coordinates.',
    component: CARTA,
    category: 'routing',
    enabledByDefault: true,
  },
  CartElle: {
    id: 'CartElle',
    label: 'Cart-Elle',
    description: 'Narrative overlay for journeys — emotional cartographer of place.',
    component: CartElle,
    category: 'overlay',
    enabledByDefault: true,
  },
  'Ch@': {
    id: 'Ch@',
    label: 'Ch@',
    description: 'Primary conversational agent, routed through DeepSeek via LLM core.',
    component: ChAt,
    category: 'chat',
    enabledByDefault: true,
  },
  'DogsBod-i': {
    id: 'DogsBod-i',
    label: 'Dog’s Bod-i',
    description:
      'System fault handler and visible “something broke” guardian for users in distress.',
    component: DogsBodi,
    category: 'recovery',
    enabledByDefault: true,
  },
  'He@l': {
    id: 'He@l',
    label: 'He@l',
    description:
      'Cognitive and emotional load monitor that logs strain and pings the He@l flows.',
    component: Heal,
    category: 'healing',
    enabledByDefault: true,
  },
  MissTriv: {
    id: 'MissTriv',
    label: 'Miss Triv',
    description:
      'Checkpoint and trivial-gate validator, making sure flows match expectations.',
    component: MissTriv,
    category: 'guardian',
    enabledByDefault: true,
  },
  MsTravElle: {
    id: 'MsTravElle',
    label: 'Ms Trav-Elle',
    description:
      'Destination overlay advisor — nudges itineraries toward emotionally safer choices.',
    component: MsTravElle,
    category: 'overlay',
    enabledByDefault: true,
  },
  // 'Oracle': {
  //   id: 'Oracle',
  //   label: 'Oracle',
  //   description: 'Price, risk, and resonance forecasting core.',
  //   component: Oracle,
  //   category: 'routing',
  //   enabledByDefault: true,
  // },
  // 'Troll': {
  //   id: 'Troll',
  //   label: 'Troll',
  //   description: 'Community disruption sentinel and pattern watcher.',
  //   component: Troll,
  //   category: 'guardian',
  //   enabledByDefault: true,
  // },
  // 'CaptainFailSafe': {
  //   id: 'CaptainFailSafe',
  //   label: 'Captain F@il-Safe',
  //   description: 'Ultimate last-line safety cut-out for catastrophic failures.',
  //   component: CaptainFailSafe,
  //   category: 'guardian',
  //   enabledByDefault: true,
  // },
};

/**
 * Return the full definition for a given agent id.
 */
export function getAgentDefinition(id: AgentId): AgentDefinition | undefined {
  return agentRegistry[id];
}

/**
 * Return the React component for an agent id, or null if not registered.
 */
export function getAgentComponent(id: AgentId): ComponentType<any> | null {
  return agentRegistry[id]?.component ?? null;
}

/**
 * List all registered agents.
 */
export function listAgents(): AgentDefinition[] {
  return Object.values(agentRegistry);
}

/**
 * Check if an agent is known and enabled by default.
 */
export function isAgentEnabled(id: AgentId): boolean {
  const def = agentRegistry[id];
  return !!def && def.enabledByDefault;
}
