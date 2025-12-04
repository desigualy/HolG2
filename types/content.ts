// types/content.ts
// Canonical content type definitions for HolidayGo2.com
// CUT-001: This file replaces the previous stub implementation and
// provides real, production-grade TypeScript types for content flows.

/**
 * The kind of content being managed/rendered.
 * Mirrors usage in admin content tools and Supabase "content" table.
 */
export type ContentType = 'page' | 'blog' | 'faq' | 'banner' | 'promotion';

/**
 * Publication status for a content item.
 */
export type ContentStatus = 'draft' | 'published';

/**
 * Core content item as stored in Supabase and manipulated by admin tools.
 * This shape mirrors the local definitions in:
 * - components/admin/ContentEditorModal.tsx
 * - app/admin/content/page.tsx
 */
export interface ContentItem {
  id: string | number;
  title: string;
  description: string;
  content: string;
  type: ContentType;
  status: ContentStatus;
  slug: string;
  author: string;
  created_at?: string;
  updated_at?: string;
}

/**
 * Lightweight content block used for small static snippets such as
 * trivia, tips, banners, or text fragments that don't need full
 * ContentItem metadata.
 *
 * Used by:
 * - lib/fallback/triviaGenerator.ts
 */
export interface ContentBlock {
  content: string;
  lastUpdated: string;
}
