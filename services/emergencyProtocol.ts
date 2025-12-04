// services/emergencyProtocol.ts

/**
 * Emergency Protocol service
 *
 * Canonical place to:
 * - Raise and resolve emergency events (e.g. fail-safe triggers, panic buttons)
 * - Track current emergency state for UI overlays and routing decisions
 * - Subscribe to changes in emergency state from React components or services
 *
 * No external I/O here – it is purely an in-memory coordination layer
 * that can later be wired to logging or remote alerting.
 */

export type EmergencySeverity = 'info' | 'warning' | 'critical';

export type EmergencyCategory =
  | 'SYSTEM'
  | 'PAYMENT'
  | 'SECURITY'
  | 'DATA'
  | 'TRAVEL_DISRUPTION'
  | 'HEALTH'
  | 'CUSTOM';

export interface EmergencyEvent {
  id: string;
  code: string;
  message: string;
  severity: EmergencySeverity;
  category: EmergencyCategory;
  source?: string;
  createdAt: string;
  resolvedAt?: string;
  resolutionNote?: string;
  meta?: Record<string, unknown>;
}

export interface EmergencyState {
  active: boolean;
  current?: EmergencyEvent;
  history: EmergencyEvent[];
}

type EmergencySubscriber = (state: EmergencyState) => void;

class EmergencyProtocol {
  private current: EmergencyEvent | undefined;

  private history: EmergencyEvent[] = [];

  private subscribers = new Set<EmergencySubscriber>();

  private idCounter = 0;

  raise(input: {
    code: string;
    message: string;
    severity?: EmergencySeverity;
    category?: EmergencyCategory;
    source?: string;
    meta?: Record<string, unknown>;
  }): EmergencyEvent {
    const now = new Date().toISOString();

    const event: EmergencyEvent = {
      id: this.generateId(),
      code: input.code,
      message: input.message,
      severity: input.severity ?? 'critical',
      category: input.category ?? 'SYSTEM',
      source: input.source,
      createdAt: now,
      meta: input.meta,
    };

    if (this.current) {
      // Push previous current into history
      this.history.unshift(this.current);
    }

    this.current = event;
    this.notify();
    return event;
  }

  resolve(resolution: {
    id?: string;
    code?: string;
    resolutionNote?: string;
  }): EmergencyEvent | null {
    if (!this.current) return null;

    const matchesId = resolution.id && this.current.id === resolution.id;
    const matchesCode = resolution.code && this.current.code === resolution.code;

    // If neither id nor code matches, we refuse to resolve.
    if (!matchesId && !matchesCode) {
      return null;
    }

    const now = new Date().toISOString();
    this.current = {
      ...this.current,
      resolvedAt: now,
      resolutionNote: resolution.resolutionNote,
    };

    // Move to history
    this.history.unshift(this.current);
    const resolved = this.current;

    this.current = undefined;
    this.notify();

    return resolved;
  }

  clearAllHistory(): void {
    this.current = undefined;
    this.history = [];
    this.notify();
  }

  getState(): EmergencyState {
    return {
      active: !!this.current,
      current: this.current,
      history: [...this.history],
    };
  }

  subscribe(subscriber: EmergencySubscriber): () => void {
    this.subscribers.add(subscriber);
    // Immediately push current state
    subscriber(this.getState());

    return () => {
      this.subscribers.delete(subscriber);
    };
  }

  private notify(): void {
    const snapshot = this.getState();
    for (const subscriber of this.subscribers) {
      try {
        subscriber(snapshot);
      } catch {
        // Swallow to avoid feedback loops – subscribers must guard themselves.
      }
    }
  }

  private generateId(): string {
    this.idCounter += 1;
    return `emg-${Date.now().toString(36)}-${this.idCounter.toString(36)}`;
  }
}

// Singleton instance
const emergency = new EmergencyProtocol();

/**
 * Public API surface
 */

export function raiseEmergency(input: {
  code: string;
  message: string;
  severity?: EmergencySeverity;
  category?: EmergencyCategory;
  source?: string;
  meta?: Record<string, unknown>;
}): EmergencyEvent {
  return emergency.raise(input);
}

export function resolveEmergency(resolution: {
  id?: string;
  code?: string;
  resolutionNote?: string;
}): EmergencyEvent | null {
  return emergency.resolve(resolution);
}

export function getEmergencyState(): EmergencyState {
  return emergency.getState();
}

export function isEmergencyActive(): boolean {
  return emergency.getState().active;
}

export function subscribeToEmergencyState(
  subscriber: EmergencySubscriber
): () => void {
  return emergency.subscribe(subscriber);
}

/**
 * Utility to get the latest critical emergency, if any.
 */
export function getLatestCriticalEmergency(): EmergencyEvent | undefined {
  const state = emergency.getState();
  if (!state.current) return undefined;
  if (state.current.severity === 'critical') return state.current;
  return state.history.find((event) => event.severity === 'critical');
}
