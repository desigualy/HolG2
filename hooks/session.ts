// hooks/session.ts
// Canonical wrapper for session memory handling.
//
// This replaces the previous AUTO-GENERATED STUB and delegates to the
// concrete implementation in `hooks/useSessionMemory.ts`. Any code
// importing from "@/hooks/session" now gets real behaviour.

import {
  useSessionMemory as baseUseSessionMemory,
  type MemoryData,
} from '@/hooks/useSessionMemory';

// Re-export the underlying MemoryData type so callers can stay typed.
export type { MemoryData };

/**
 * useSessionMemory
 *
 * Generic hook for storing conversational / session-scoped data.
 * This is just a re-export so existing imports from "@/hooks/session"
 * and "@/hooks" remain valid.
 */
export const useSessionMemory = baseUseSessionMemory;

export default baseUseSessionMemory;
