export type FailsafeLevel = 'info' | 'warn' | 'error';

export interface FailsafeEvent {
  id: string;
  level: FailsafeLevel;
  message: string;
  timestamp?: string;
  meta?: Record<string, unknown>;
}

const events: FailsafeEvent[] = [];

export function logFailsafeEvent(event: FailsafeEvent): void {
  const enriched: FailsafeEvent = {
    ...event,
    timestamp: event.timestamp ?? new Date().toISOString(),
  };
  events.push(enriched);
  if (typeof console !== 'undefined') {
    console.warn('[failsafe]', enriched);
  }
}

export function getFailsafeEvents(): FailsafeEvent[] {
  return [...events];
}
