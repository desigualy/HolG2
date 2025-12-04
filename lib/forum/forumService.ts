// lib/forum/forumService.ts

// Canonical barrel for ForumService.
// This wires the public ForumService API to the underlying implementation
// in lib/forum/services/ForumService.ts, preserving the original layout
// while giving tests and other callers a stable import path.
//
// Usage:
//   import ForumServiceModule from '@/lib/forum/forumService';
//   import { ForumService } from '@/lib/forum/forumService';

import * as ForumServiceModule from './services/ForumService';

export * from './services/ForumService';

export default ForumServiceModule;
