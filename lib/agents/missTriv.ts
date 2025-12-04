// lib/agents/missTriv.ts

export interface SimpleAgentConfig {
  id: string;
  title: string;
  description: string;
}

export const config: SimpleAgentConfig = {
  id: 'Miss Triv',
  title: 'Miss Triv',
  description: 'Micro-hint and coaching agent for small stuck states.',
};

export function getFallbackMessage(context: string, originalMessage: string): string {
  const fallbackMessages: Record<string, string> = {
    OFFLINE_ERROR: `The sanctuary whispers: "${originalMessage}". Your journey continues safely offline.`,
    DIAGNOSTICS_FAILURE: `Pathfinding tools say: "${originalMessage}". Try gentle connection steps.`,
    DEFAULT: `The journey map notes: "${originalMessage}". We're restoring calm.`,
  };

  return fallbackMessages[context] || fallbackMessages.DEFAULT;
}
