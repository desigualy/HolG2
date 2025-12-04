// lib/forum/dtos/UpdateCategory.dto.ts

/**
 * DTO for updating an existing forum category.
 * Not currently used by ForumService directly, but provided
 * for completeness and future endpoints.
 */
export interface UpdateCategoryDto {
  /**
   * Updated name (optional).
   */
  name?: string;

  /**
   * Updated description (optional).
   */
  description?: string;

  /**
   * Updated parent category link (optional).
   */
  parentCategoryId?: string | number | null;

  /**
   * Updated sort order (optional).
   */
  sortOrder?: number;

  /**
   * Updated slug (optional).
   */
  slug?: string;

  /**
   * Arbitrary metadata.
   */
  meta?: Record<string, unknown>;
}
