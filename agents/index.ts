// agents/index.ts
//
// Public export surface for agent metadata and helpers.

export type { AgentId, AgentProfile, AgentRole } from './AgentProfile';
export { getAgentProfile, listAgentProfiles, findAgentsForScope } from './AgentProfile';

export type { AgentAvatar, AvatarShape } from './AgentAvatar';
export { getAgentAvatar, listAgentAvatars, resolveAvatarForPath } from './AgentAvatar';

export type {
  DeepSeekRole,
  DeepSeekMessage,
  DeepSeekChatOptions,
  DeepSeekChatResponse,
} from './DeepSeek';
export {
  getDeepSeekApiKey,
  getDeepSeekApiUrl,
  callDeepSeekChat,
} from './DeepSeek';

export type { IssueSeverity, SystemIssue, HealthSnapshot } from './DogsBodI';
export { createIssue, aggregateHealth, normaliseError } from './DogsBodI';
