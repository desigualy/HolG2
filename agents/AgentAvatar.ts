// agents/AgentAvatar.ts
//
// Maps agents to visual avatars for UI layers.
// Pure data + helpers, no React here.

import type { AgentId } from './AgentProfile';

export type AvatarShape = 'circle' | 'rounded' | 'square';

export interface AgentAvatar {
  id: AgentId;
  label: string;       // Short label used in UI
  emoji: string;       // Primary emoji glyph
  color: string;       // Base solid color
  shape: AvatarShape;

  // Option C – richer avatar model for future expansion
  gradient?: string;   // Optional gradient background for chips/avatars
  initials?: string;   // Fallback initials if emoji not used
  name?: string;       // Human-friendly display name
}

// We keep this partial so missing entries gracefully fall back.
const avatars: Partial<Record<AgentId, AgentAvatar>> = {
  'ch@': {
    id: 'ch@',
    label: 'Ch@',
    emoji: '💬',
    color: '#38bdf8',
    shape: 'circle',
  },
  oracle: {
    id: 'oracle',
    label: 'Oracle',
    emoji: '🔮',
    color: '#a855f7',
    shape: 'circle',
  },
  'ms-trav-elle': {
    id: 'ms-trav-elle',
    label: 'Ms Trav-Elle',
    emoji: '🧳',
    color: '#f97316',
    shape: 'rounded',
  },
  troll: {
    id: 'troll',
    label: 'Troll',
    emoji: '🧌',
    color: '#16a34a',
    shape: 'circle',
  },
  'dogs-bod-i': {
    id: 'dogs-bod-i',
    label: 'DogsBod-i',
    emoji: '🛠️',
    color: '#0ea5e9',
    shape: 'rounded',
  },
  'he@l': {
    id: 'he@l',
    label: 'He@l',
    emoji: '💚',
    color: '#10b981',
    shape: 'circle',
  },
};

// Internal helper to build initials from a label
const buildInitials = (label: string): string => {
  const trimmed = (label || '').trim();
  if (!trimmed) return 'AG';

  const parts = trimmed.split(/\s+/);
  const letters = parts
    .map(part => part[0]?.toUpperCase() ?? '')
    .join('')
    .slice(0, 3);

  return letters || 'AG';
};

/**
 * Returns a fully-populated avatar object for the given agent ID.
 * Never returns null – falls back to a generic avatar when unknown.
 */
export const getAgentAvatar = (id: AgentId): AgentAvatar => {
  const base: AgentAvatar =
    avatars[id] ??
    ({
      id,
      label: 'Agent',
      emoji: '👤',
      color: '#64748b',
      shape: 'circle',
    } as AgentAvatar);

  const label = base.label || 'Agent';

  const initials = base.initials ?? buildInitials(label);
  const gradient =
    base.gradient ??
    `linear-gradient(135deg, ${base.color}, #020617)`;
  const name = base.name ?? label;

  return {
    ...base,
    label,
    initials,
    gradient,
    name,
  };
};

/**
 * Rough path → avatar resolver for major sections.
 * Defaults to Ch@ when nothing matches.
 */
export const resolveAvatarForPath = (path: string): AgentAvatar => {
  const clean = path || '/';

  if (clean.startsWith('/oracle')) {
    return getAgentAvatar('oracle' as AgentId);
  }

  if (clean.startsWith('/forum') || clean.startsWith('/community')) {
    return getAgentAvatar('troll' as AgentId);
  }

  if (clean.startsWith('/itinerary') || clean.startsWith('/packages')) {
    return getAgentAvatar('ms-trav-elle' as AgentId);
  }

  if (clean.startsWith('/admin') || clean.startsWith('/status')) {
    return getAgentAvatar('dogs-bod-i' as AgentId);
  }

  if (clean.startsWith('/heal') || clean.startsWith('/wellbeing')) {
    return getAgentAvatar('he@l' as AgentId);
  }

  // Default to Ch@ for generic chat / landing.
  return getAgentAvatar('ch@' as AgentId);
};

export const listAgentAvatars = (): AgentAvatar[] =>
  Object.values(avatars)
    .filter((a): a is AgentAvatar => Boolean(a))
    .map(a => getAgentAvatar(a.id));
