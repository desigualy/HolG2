// lib/forum/dtos/CreateThread.dto.ts

/**
 * DTO for creating a new thread.
 * Must match ForumService usage:
 * - categoryId
 * - title
 * - content
 */
export interface CreateThreadDto {
  /**
   * Category the thread belongs to.
   * ForumService reads dto.categoryId and casts to number.
   */
  categoryId: string | number;

  /**
   * Thread title.
   */
  title: string;

  /**
   * Main body content of the first post in the thread.
   * ForumService reads dto.content for moderation + emotion analysis.
   */
  content: string;

  /**
   * Optional short summary or preview.
   */
  summary?: string;

  /**
   * Optional tags or labels for the thread.
   */
  tags?: string[];

  /**
   * Optional pin flag.
   */
  isPinned?: boolean;

  /**
   * Optional resonance/sentiment hint (0–1).
   */
  resonanceHint?: number;

  /**
   * Arbitrary metadata.
   */
  meta?: Record<string, unknown>;
}
