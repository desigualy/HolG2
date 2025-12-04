// lib/forum/entities/ForumCategory.ts

// Keep this file focused purely on the ForumCategory shape.
// ForumThread and ForumPost live in their own files.

import type { ForumThread } from './ForumThread';

/**
 * ForumCategory
 *
 * Logical category for threads in the HolidayGo2 forum.
 * This is a pure TypeScript model – no ORM decorators –
 * compatible with the AnyRepository pattern used in ForumService.
 */
export interface ForumCategory {
  /** UUID string identifier */
  id: string;

  /** Display name of the category (e.g. "Flight Anxiety Support") */
  name: string;

  /** Optional longer description for UI tooltips / headers */
  description?: string | null;

  /**
   * Dominant emotional tone of the category.
   * Example values: "calm", "supportive", "high-energy".
   */
  emotionalTone: string;

  /**
   * Minimum resonance score required for a thread to be accepted
   * into this category. 0–1 range.
   */
  resonanceThreshold: number;

  /**
   * Whether new threads in this category should go through
   * pre-moderation before being published.
   */
  requiresModeration: boolean;

  /**
   * Threads belonging to this category.
   * Optional because most call sites don’t need eager relations.
   */
  threads?: ForumThread[];
}
