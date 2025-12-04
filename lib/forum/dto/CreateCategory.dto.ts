// lib/forum/dtos/CreateCategory.dto.ts

/**
 * DTO for creating a new forum category.
 * Must match ForumService usage:
 * - name
 * - description
 * - parentCategoryId (optional)
 * - sortOrder (optional)
 */
export interface CreateCategoryDto {
  /**
   * Category display name.
   */
  name: string;

  /**
   * Optional description / helper text.
   */
  description?: string;

  /**
   * Optional parent category – if set, this category is a subcategory.
   * ForumService calls dto.parentCategoryId.
   */
  parentCategoryId?: number | string | null;

  /**
   * Optional sort order – lower means earlier in lists.
   * ForumService calls dto.sortOrder.
   */
  sortOrder?: number;

  /**
   * Arbitrary metadata.
   */
  meta?: Record<string, unknown>;
}
