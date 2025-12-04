// lib/forum/dtos/UpdateThread.dto.ts

/**
 * DTO for updating an existing thread.
 * Kept minimal so it stays compatible with ForumThread shape.
 */
export interface UpdateThreadDto {
  /**
   * Updated title (optional).
   */
  title?: string;

  /**
   * Updated body content (optional).
   */
  content?: string;
}
