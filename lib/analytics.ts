export interface EventPayload {
  name: string;
  timestamp?: string;
  props?: Record<string, unknown>;
}

/**
 * VERY small analytics shim.
 * Real sinks can hook onto this function; by default it just logs.
 */
export function trackEvent(evt: EventPayload): void {
  const payload = {
    ...evt,
    timestamp: evt.timestamp ?? new Date().toISOString(),
  };
  if (typeof console !== 'undefined') {
    console.debug('[analytics]', payload);
  }
}
