// lib/forum/dtos/CreatePost.dto.ts

/**
 * DTO for creating a new post inside an existing thread.
 * Must match ForumService usage:
 * - content
 */
export interface CreatePostDto {
  /**
   * Thread this post belongs to.
   * ForumService passes an explicit threadId separately,
   * but we keep this for completeness / other callers.
   */
  threadId?: string | number;

  /**
   * Text content of the post.
   * ForumService reads dto.content for moderation + emotion analysis.
   */
  content: string;

  /**
   * Optional parent post ID for reply-style hierarchies.
   */
  parentPostId?: string | number | null;

  /**
   * Optional marker when the post is an answer/solution.
   */
  isAnswer?: boolean;

  /**
   * Optional resonance/sentiment hint (0–1).
   */
  resonanceHint?: number;

  /**
   * Arbitrary metadata.
   */
  meta?: Record<string, unknown>;
}
