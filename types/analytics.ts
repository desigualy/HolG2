// types/analytics.ts

/**
 * Analytics & telemetry types
 *
 * These are used by the internal analytics layer to describe events,
 * context and payloads in a consistent way without tying us to any
 * particular vendor (PostHog, Plausible, etc.).
 */

export type AnalyticsEventName =
  | 'page_view'
  | 'search_performed'
  | 'booking_created'
  | 'booking_cancelled'
  | 'wishlist_updated'
  | 'error_occurred'
  | 'performance_metric'
  | 'custom';

export interface AnalyticsContext {
  url?: string;
  path?: string;
  referrer?: string;
  locale?: string;
  deviceType?: 'desktop' | 'mobile' | 'tablet' | 'other';
  userAgent?: string;
}

/**
 * Base event shape – everything the analytics layer needs to ship
 * an event to a backend or vendor.
 */
export interface BaseAnalyticsEvent {
  id: string;
  name: AnalyticsEventName | string;
  occurredAt: string;
  userId?: string;
  sessionId?: string;
  anonymousId?: string;
  context?: AnalyticsContext;
  properties?: Record<string, unknown>;
}

// More specific structural event flavours

export interface PageViewEvent extends BaseAnalyticsEvent {
  name: 'page_view';
  context: AnalyticsContext & {
    path: string;
  };
}

export interface SearchEvent extends BaseAnalyticsEvent {
  name: 'search_performed';
  properties: {
    query: string;
    resultCount?: number;
    filters?: Record<string, unknown>;
  } & Record<string, unknown>;
}

export interface BookingCreatedEvent extends BaseAnalyticsEvent {
  name: 'booking_created';
  properties: {
    bookingId: string;
    destination: string;
    startDate: string;
    endDate: string;
    totalAmount: number;
    currency: string;
  } & Record<string, unknown>;
}

export interface BookingCancelledEvent extends BaseAnalyticsEvent {
  name: 'booking_cancelled';
  properties: {
    bookingId: string;
    refundAmount?: number;
    currency?: string;
    reason?: string;
  } & Record<string, unknown>;
}

export interface ErrorEvent extends BaseAnalyticsEvent {
  name: 'error_occurred';
  properties: {
    message: string;
    stack?: string;
    boundary?: string;
    fatal?: boolean;
  } & Record<string, unknown>;
}

export interface PerformanceMetricEvent extends BaseAnalyticsEvent {
  name: 'performance_metric';
  properties: {
    metric: string;
    value: number;
    unit?: string;
  } & Record<string, unknown>;
}

/**
 * Union of all known event types plus a generic fallback.
 */
export type AnalyticsEvent =
  | PageViewEvent
  | SearchEvent
  | BookingCreatedEvent
  | BookingCancelledEvent
  | ErrorEvent
  | PerformanceMetricEvent
  | BaseAnalyticsEvent;
