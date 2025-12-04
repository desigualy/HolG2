// types/dogsbod.ts
// CUT-001: Canonical DogsBod types for background processor state & tasks.

/**
 * Runtime state of the DogsBod-i background processor.
 *
 * Matches the states used in lib/dogsbod.ts:
 *  - 'dormant'
 *  - 'idle'
 *  - 'active'
 *  - 'paused'
 *  - 'error'
 */
export type DogsBodStatus =
  | 'dormant'
  | 'idle'
  | 'active'
  | 'paused'
  | 'error';

/**
 * More specific task status for individual DogsBod tasks.
 *
 * We allow completed/failed in addition to the processor's core states
 * because lib/dogsbod.ts pushes tasks with status 'completed'.
 */
export type DogsBodTaskStatus =
  | DogsBodStatus
  | 'completed'
  | 'failed';

/**
 * Canonical DogsBod task descriptor.
 *
 * This is intentionally generic so other subsystems can attach metadata
 * without fighting the type system.
 */
export interface DogsBodTask {
  /** Stable task identifier – UUID, hash, or incrementing ID. */
  id: string;

  /** Human-readable label for logs / UI. */
  name: string;

  /** Current lifecycle status. */
  status: DogsBodTaskStatus;

  /** Unix ms timestamp when the task was created. */
  createdAt: number;

  /** Optional timestamp for completion / failure. */
  finishedAt?: number | null;

  /**
   * Optional payload metadata – parameters, debug info, etc.
   * Kept open for future extensions.
   */
  meta?: Record<string, unknown>;
}
