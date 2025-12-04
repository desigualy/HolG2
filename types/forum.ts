// types/forum.ts
//
// Shared domain types for the community/forum layer:
// - Threads
// - Posts
// - Reactions
// - Emotion overlays
// - Moderation events

import type { EmotionalState, Resonance, EmotionalEvent } from './emotional';

export type ForumVisibility = 'public' | 'unlisted' | 'private' | 'staff';

export type ForumCategorySlug =
  | 'general'
  | 'trip-ideas'
  | 'deals'
  | 'safety'
  | 'accessibility'
  | 'off-topic'
  | (string & {});

export interface ForumUserProfile {
  id: string;
  displayName: string;
  avatarUrl?: string;
  bio?: string;
  joinedAt: string; // ISO date-time
  isStaff?: boolean;
  isExpert?: boolean;
  badges?: string[];
}

export interface ForumCategory {
  slug: ForumCategorySlug;
  name: string;
  description?: string;
  visibility: ForumVisibility;
  position: number;
  createdAt: string;
  updatedAt: string;
}

/**
 * Light-weight emotional meta attached to a thread or post.
 * Derived using EmotionAnalysisService and soulprint hooks.
 */
export interface ForumEmotionMeta {
  primary: EmotionalState;
  resonance: Resonance;
  lastUpdated: string; // ISO
  lastEvent?: EmotionalEvent;
  tags?: string[];
}

/**
 * Single reaction on a post.
 */
export type ForumReactionType =
  | 'like'
  | 'love'
  | 'support'
  | 'insightful'
  | 'funny'
  | 'warning'
  | (string & {});

export interface ForumReaction {
  id: string;
  type: ForumReactionType;
  userId: string;
  createdAt: string;
}

/**
 * Core forum post in a thread.
 */
export interface ForumPost {
  id: string;
  threadId: string;
  authorId: string;
  content: string;
  createdAt: string;
  updatedAt?: string;
  editedById?: string;
  isDeleted?: boolean;
  deletedAt?: string;
  deletedById?: string;
  parentPostId?: string | null;
  reactions?: ForumReaction[];
  emotionMeta?: ForumEmotionMeta;
  attachments?: ForumAttachment[];
}

/**
 * File/link attached to a post.
 */
export interface ForumAttachment {
  id: string;
  type: 'image' | 'file' | 'link';
  url: string;
  filename?: string;
  mimeType?: string;
  sizeBytes?: number;
}

/**
 * Root thread representing a travel discussion.
 */
export interface ForumThread {
  id: string;
  slug?: string;
  categorySlug: ForumCategorySlug;
  title: string;
  authorId: string;
  createdAt: string;
  updatedAt: string;
  lastPostAt: string;
  visibility: ForumVisibility;
  isLocked: boolean;
  isPinned: boolean;
  tags?: string[];
  emotionMeta?: ForumEmotionMeta;
  postCount: number;
  viewCount: number;
}

/**
 * Moderator actions for safety / abuse handling.
 */
export type ForumModerationActionType =
  | 'lock_thread'
  | 'unlock_thread'
  | 'pin_thread'
  | 'unpin_thread'
  | 'delete_post'
  | 'restore_post'
  | 'ban_user'
  | 'unban_user'
  | 'flag_content'
  | (string & {});

export interface ForumModerationAction {
  id: string;
  type: ForumModerationActionType;
  threadId?: string;
  postId?: string;
  targetUserId?: string;
  moderatorId: string;
  reason?: string;
  createdAt: string;
}

/**
 * Search/filter shape for the forum listing endpoints.
 */
export interface ForumThreadSearchFilters {
  categorySlug?: ForumCategorySlug | ForumCategorySlug[];
  authorId?: string;
  tag?: string;
  query?: string;
  visibility?: ForumVisibility;
  isPinned?: boolean;
}

/**
 * Generic paginated response container used by forum endpoints.
 */
export interface ForumPaginatedResult<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
}
