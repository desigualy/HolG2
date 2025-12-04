// services/DogsBod-i.ts

/**
 * DogsBod-i service
 *
 * Operational chores + background task tracking.
 *
 * This module is responsible for:
 * - Registering background/maintenance tasks
 * - Tracking their status and last error
 * - Exposing a subscription API for UI components (e.g. DogsBodLoader)
 *
 * All state is kept in-memory per runtime instance, which is acceptable for:
 * - Edge/server ephemeral workers
 * - Client bundles using the same module
 */

export type DogsBodTaskStatus =
  | 'PENDING'
  | 'RUNNING'
  | 'SUCCESS'
  | 'FAILED'
  | 'CANCELLED';

export type DogsBodTaskKind =
  | 'HEALTH_CHECK'
  | 'CACHE_WARM'
  | 'RESYNC'
  | 'SOULPRINT_VERIFY'
  | 'SEARCH_INDEX'
  | 'EMERGENCY_RECOVERY'
  | 'MIGRATION'
  | 'CUSTOM';

export interface DogsBodTask {
  id: string;
  kind: DogsBodTaskKind;
  label: string;
  status: DogsBodTaskStatus;
  createdAt: string;
  updatedAt: string;
  startedAt?: string;
  finishedAt?: string;
  errorMessage?: string;
  meta?: Record<string, unknown>;
}

export interface DogsBodSnapshot {
  tasks: DogsBodTask[];
  activeTaskCount: number;
  failingTaskCount: number;
  lastError?: string;
  lastErrorAt?: string;
  isSystemHealthy: boolean;
}

type Subscriber = (snapshot: DogsBodSnapshot) => void;

class DogsBodRegistry {
  private tasks = new Map<string, DogsBodTask>();

  private subscribers = new Set<Subscriber>();

  private lastError: string | undefined;

  private lastErrorAt: string | undefined;

  private idCounter = 0;

  registerTask(
    kind: DogsBodTaskKind,
    label: string,
    meta?: Record<string, unknown>
  ): DogsBodTask {
    const id = this.generateId();
    const now = new Date().toISOString();

    const task: DogsBodTask = {
      id,
      kind,
      label,
      status: 'PENDING',
      createdAt: now,
      updatedAt: now,
      meta,
    };

    this.tasks.set(id, task);
    this.notify();
    return task;
  }

  startTask(id: string): DogsBodTask | null {
    const task = this.tasks.get(id);
    if (!task) return null;

    const now = new Date().toISOString();
    task.status = 'RUNNING';
    task.startedAt = task.startedAt ?? now;
    task.updatedAt = now;

    this.tasks.set(id, task);
    this.notify();
    return task;
  }

  completeTask(id: string): DogsBodTask | null {
    const task = this.tasks.get(id);
    if (!task) return null;

    const now = new Date().toISOString();
    task.status = 'SUCCESS';
    task.finishedAt = now;
    task.updatedAt = now;

    this.tasks.set(id, task);
    this.notify();
    return task;
  }

  failTask(id: string, errorMessage: string): DogsBodTask | null {
    const task = this.tasks.get(id);
    if (!task) return null;

    const now = new Date().toISOString();
    task.status = 'FAILED';
    task.finishedAt = now;
    task.updatedAt = now;
    task.errorMessage = errorMessage;

    this.tasks.set(id, task);
    this.lastError = errorMessage;
    this.lastErrorAt = now;

    this.notify();
    return task;
  }

  cancelTask(id: string): DogsBodTask | null {
    const task = this.tasks.get(id);
    if (!task) return null;

    const now = new Date().toISOString();
    task.status = 'CANCELLED';
    task.finishedAt = task.finishedAt ?? now;
    task.updatedAt = now;

    this.tasks.set(id, task);
    this.notify();
    return task;
  }

  clearFinishedTasks(): void {
    for (const [id, task] of this.tasks.entries()) {
      if (task.status === 'SUCCESS' || task.status === 'CANCELLED') {
        this.tasks.delete(id);
      }
    }
    this.notify();
  }

  snapshot(): DogsBodSnapshot {
    const tasks = Array.from(this.tasks.values()).sort((a, b) =>
      a.createdAt.localeCompare(b.createdAt)
    );

    const activeTaskCount = tasks.filter(
      (task) => task.status === 'PENDING' || task.status === 'RUNNING'
    ).length;

    const failingTaskCount = tasks.filter(
      (task) => task.status === 'FAILED'
    ).length;

    return {
      tasks,
      activeTaskCount,
      failingTaskCount,
      lastError: this.lastError,
      lastErrorAt: this.lastErrorAt,
      isSystemHealthy: failingTaskCount === 0,
    };
  }

  subscribe(subscriber: Subscriber): () => void {
    this.subscribers.add(subscriber);
    // Immediately emit snapshot to new subscriber
    subscriber(this.snapshot());

    return () => {
      this.subscribers.delete(subscriber);
    };
  }

  private notify(): void {
    const snapshot = this.snapshot();
    for (const subscriber of this.subscribers) {
      try {
        subscriber(snapshot);
      } catch {
        // Subscribers must be resilient; we deliberately swallow errors here.
      }
    }
  }

  private generateId(): string {
    this.idCounter += 1;
    return `dogs-${Date.now().toString(36)}-${this.idCounter.toString(36)}`;
  }
}

// Singleton registry instance shared across imports.
const registry = new DogsBodRegistry();

/**
 * Public API wrappers
 */

export function registerDogsBodTask(
  kind: DogsBodTaskKind,
  label: string,
  meta?: Record<string, unknown>
): DogsBodTask {
  return registry.registerTask(kind, label, meta);
}

export function startDogsBodTask(id: string): DogsBodTask | null {
  return registry.startTask(id);
}

export function completeDogsBodTask(id: string): DogsBodTask | null {
  return registry.completeTask(id);
}

export function failDogsBodTask(id: string, errorMessage: string): DogsBodTask | null {
  return registry.failTask(id, errorMessage);
}

export function cancelDogsBodTask(id: string): DogsBodTask | null {
  return registry.cancelTask(id);
}

export function clearCompletedDogsBodTasks(): void {
  registry.clearFinishedTasks();
}

export function getDogsBodSnapshot(): DogsBodSnapshot {
  return registry.snapshot();
}

export function subscribeToDogsBod(
  subscriber: Subscriber
): () => void {
  return registry.subscribe(subscriber);
}

/**
 * Default export bundle for convenience imports.
 */
const DogsBodService = {
  registerDogsBodTask,
  startDogsBodTask,
  completeDogsBodTask,
  failDogsBodTask,
  cancelDogsBodTask,
  clearCompletedDogsBodTasks,
  getDogsBodSnapshot,
  subscribeToDogsBod,
};

export default DogsBodService;
