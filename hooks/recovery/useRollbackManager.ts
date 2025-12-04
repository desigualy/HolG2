// hooks/recovery/useRollbackManager.ts

export interface RollbackAction {
  id: string;
  label: string;
  createdAt: Date;
}

export interface RollbackManager {
  actions: RollbackAction[];
  canRollback: boolean;
  triggerRollback: (id: string) => Promise<void>;
}

/**
 * Stub rollback manager for Captain F@il-Safe.
 * No-op behaviour, but API-safe.
 */
export function useRollbackManager(): RollbackManager {
  async function triggerRollback(_id: string): Promise<void> {
    // Intentionally a no-op stub
    return;
  }

  return {
    actions: [],
    canRollback: false,
    triggerRollback
  };
}

export default useRollbackManager;
