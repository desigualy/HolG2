export type ForumEventName =
  | 'thread_created'
  | 'post_created'
  | 'post_reported'
  | 'thread_locked';

export interface ForumEvent {
  name: ForumEventName;
  timestamp?: string;
  payload?: Record<string, unknown>;
}

/**
 * Very small logging shim for forum events.
 * In production you can replace this with a structured logger.
 */
export function logForumEvent(event: ForumEvent): void {
  const enriched = {
    ...event,
    timestamp: event.timestamp ?? new Date().toISOString(),
  };
  if (typeof console !== 'undefined') {
    console.info('[forum]', enriched);
  }
}
