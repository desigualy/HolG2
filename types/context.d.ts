// types/context.d.ts
//
// Shared contextual types for app/session/runtime state.
// This file is **types only** – no runtime implementation.

import type { EmotionalState } from './emotional';
import type { DyslexiaStylesConfig } from './accessibility';

export interface UserIdentity {
  id: string;
  soulId?: string;
  email?: string;
  displayName?: string;
  avatarUrl?: string;
  roles?: string[];
  isAdmin?: boolean;
}

export interface SessionFlags {
  isNewUser?: boolean;
  isReturningUser?: boolean;
  isGuest?: boolean;
  hasCompletedOnboarding?: boolean;
  isHighRisk?: boolean;
}

export interface SessionContext {
  user?: UserIdentity | null;
  sessionId?: string | null;
  deviceId?: string | null;
  activeBookingId?: string | null;
  lastItineraryId?: string | null;
  createdAt?: string; // ISO
  updatedAt?: string; // ISO
  flags?: SessionFlags;
}

/**
 * Captures the request-scoped bits that matter for logging and soulprint.
 */
export interface RequestContext {
  session?: SessionContext;
  emotionalState?: EmotionalState;
  ipHash?: string | null;
  userAgent?: string | null;
  locale?: string;
  path?: string;
  url?: string;
  method?: string;
  referrer?: string | null;
  traceId?: string | null;
}

/**
 * UI-level context, typically consumed by layout/components.
 */
export interface UIContext {
  themeMode: 'light' | 'dark' | 'system';
  prefersReducedMotion: boolean;
  dyslexiaStyles?: DyslexiaStylesConfig;
  fontScale?: number;
  currentRouteName?: string;
}

/**
 * Aggregated app-level context that can be threaded through
 * providers, middleware, and agent layers.
 */
export interface RuntimeContext {
  request?: RequestContext;
  ui?: UIContext;
  /**
   * Optional arbitrary extra context – deliberately untyped so that
   * feature-specific providers can hang data off this without
   * re-editing the core context types every time.
   */
  extra?: Record<string, unknown>;
}
