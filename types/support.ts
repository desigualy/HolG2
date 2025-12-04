// types/support.ts
//
// Support / helpdesk domain types.
//
// Used by:
// - services/support.ts
// - /Profile/support and admin support tools
// - notification + history layers.

import type { BookingSummary } from './booking';

export type SupportCategory =
  | 'booking'
  | 'payment'
  | 'technical'
  | 'account'
  | 'feedback'
  | 'other';

export type SupportPriority = 'low' | 'normal' | 'high' | 'urgent';

export type SupportStatus =
  | 'open'
  | 'pending_user'
  | 'pending_agent'
  | 'resolved'
  | 'closed';

export interface SupportTicket {
  id: string;
  userId?: string;
  email: string;
  name: string;
  subject: string;
  message: string;
  category: SupportCategory;
  priority: SupportPriority;
  status: SupportStatus;
  createdAt: string; // ISO
  updatedAt: string; // ISO
  closedAt?: string; // ISO
  /**
   * Optional link to a booking if the ticket is booking-related.
   */
  bookingId?: string;
  /**
   * Short, human-friendly reference for emails.
   */
  reference: string;
  /**
   * Additional metadata useful for admins (route, browser, etc.).
   */
  metadata?: Record<string, unknown>;
}

/**
 * A single message exchanged within a support ticket.
 */
export interface SupportMessage {
  id: string;
  ticketId: string;
  authorRole: 'user' | 'agent' | 'system';
  authorId?: string;
  body: string;
  createdAt: string; // ISO
  /**
   * Whether this message was visible to the user.
   */
  isInternal?: boolean;
}

/**
 * Summary used in profile and list views.
 */
export interface SupportTicketSummary {
  id: string;
  reference: string;
  subject: string;
  category: SupportCategory;
  priority: SupportPriority;
  status: SupportStatus;
  createdAt: string;
  updatedAt: string;
  booking?: BookingSummary;
}

/**
 * Search/filter and pagination types for support listing endpoints.
 */
export interface SupportTicketSearchFilters {
  userId?: string;
  status?: SupportStatus | SupportStatus[];
  category?: SupportCategory | SupportCategory[];
  createdFrom?: string; // ISO
  createdTo?: string;   // ISO
}

export interface SupportTicketPage {
  items: SupportTicketSummary[];
  page: number;
  pageSize: number;
  total: number;
  hasMore: boolean;
}
