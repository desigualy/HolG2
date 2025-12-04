// lib/forum/dtos/UpdatePost.dto.ts

/**
 * DTO for updating an existing post.
 */
export interface UpdatePostDto {
  /**
   * Updated post content (optional).
   */
  content?: string;

  /**
   * Updated answer/solution flag (optional).
   */
  isAnswer?: boolean;

  /**
   * Updated resonance hint (optional).
   */
  resonanceHint?: number;

  /**
   * Arbitrary metadata.
   */
  meta?: Record<string, unknown>;
}
