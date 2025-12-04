// types/history.ts
//
// History and timeline types used by:
// - profile activity timelines
// - soulprint / resonance trails
// - simple audit overlays (user-facing, not internal auditService)

import type { EmotionalState } from './emotional';

export type HistoryEventKind =
  | 'search'
  | 'booking_created'
  | 'booking_cancelled'
  | 'itinerary_viewed'
  | 'wishlist_updated'
  | 'support_contacted'
  | 'login'
  | 'logout'
  | 'profile_updated'
  | 'forum_post'
  | 'forum_reply'
  | (string & {});

export interface HistoryEventBase {
  id: string;
  kind: HistoryEventKind;
  userId?: string;
  sessionId?: string;
  createdAt: string; // ISO date-time
  emotionalState?: EmotionalState;
  ipHash?: string | null;
}

/**
 * Search history event.
 */
export interface SearchHistoryEvent extends HistoryEventBase {
  kind: 'search';
  query: string;
  filters?: Record<string, unknown>;
  resultCount?: number;
}

/**
 * Booking creation event.
 */
export interface BookingCreatedHistoryEvent extends HistoryEventBase {
  kind: 'booking_created';
  bookingId: string;
  destination: string;
  totalAmount: number;
  currency: string;
}

/**
 * Booking cancellation event.
 */
export interface BookingCancelledHistoryEvent extends HistoryEventBase {
  kind: 'booking_cancelled';
  bookingId: string;
  destination?: string;
  refundAmount?: number;
  currency?: string;
  reasonCode?: string;
}

/**
 * Itinerary view event.
 */
export interface ItineraryViewedHistoryEvent extends HistoryEventBase {
  kind: 'itinerary_viewed';
  itineraryId: string;
  title?: string;
}

/**
 * Wishlist update event.
 */
export interface WishlistUpdatedHistoryEvent extends HistoryEventBase {
  kind: 'wishlist_updated';
  itemId: string;
  action: 'added' | 'removed';
  destination?: string;
}

/**
 * Support contact event.
 */
export interface SupportContactedHistoryEvent extends HistoryEventBase {
  kind: 'support_contacted';
  ticketId: string;
  subject: string;
}

/**
 * Login/logout events.
 */
export interface LoginHistoryEvent extends HistoryEventBase {
  kind: 'login';
  method?: 'password' | 'magic_link' | 'social' | string;
}

export interface LogoutHistoryEvent extends HistoryEventBase {
  kind: 'logout';
}

/**
 * Forum participation events.
 */
export interface ForumPostHistoryEvent extends HistoryEventBase {
  kind: 'forum_post';
  threadId: string;
  postId: string;
  categorySlug?: string;
}

export interface ForumReplyHistoryEvent extends HistoryEventBase {
  kind: 'forum_reply';
  threadId: string;
  postId: string;
  parentPostId: string;
}

export type HistoryEvent =
  | SearchHistoryEvent
  | BookingCreatedHistoryEvent
  | BookingCancelledHistoryEvent
  | ItineraryViewedHistoryEvent
  | WishlistUpdatedHistoryEvent
  | SupportContactedHistoryEvent
  | LoginHistoryEvent
  | LogoutHistoryEvent
  | ForumPostHistoryEvent
  | ForumReplyHistoryEvent
  | HistoryEventBase;

/**
 * Timeline entry as presented in the Profile UI.
 * Allows grouping and pre-formatted labels.
 */
export interface HistoryTimelineEntry {
  id: string;
  event: HistoryEvent;
  label: string;
  description?: string;
  icon?: string;
  groupKey?: string; // e.g. "2025-12-02"
}

/**
 * Paginated history response for profile screens.
 */
export interface HistoryPage {
  items: HistoryTimelineEntry[];
  page: number;
  pageSize: number;
  total: number;
  hasMore: boolean;
}
