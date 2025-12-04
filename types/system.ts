// types/system.ts
//
// System / runtime / feature flag domain types.
//
// Used by:
// - admin/system dashboards
// - monitoring/health overlays
// - environment-aware components.

import type { RuntimeEnv } from './dev';

export interface VersionInfo {
  /**
   * Semantic version string for the application.
   * e.g. "1.0.0"
   */
  appVersion: string;
  /**
   * Git commit hash or CI build id.
   */
  buildId?: string;
  /**
   * Short human-readable label for the release.
   * e.g. "build-001", "beta-3"
   */
  releaseName?: string;
  /**
   * ISO timestamp when this build was produced.
   */
  builtAt?: string;
}

/**
 * Static application information for display in About / Admin pages.
 */
export interface AppInfo {
  name: string;
  description?: string;
  /**
   * Public-facing domain, e.g. "holidaygo2.com".
   */
  primaryDomain?: string;
  /**
   * Optional support contact email.
   */
  supportEmail?: string;
  /**
   * Optional URL to status page.
   */
  statusPageUrl?: string;
}

/**
 * System/runtime information snapshot.
 */
export interface SystemRuntimeInfo {
  env: RuntimeEnv;
  nodeVersion?: string;
  /**
   * Next.js / framework version string.
   */
  frameworkVersion?: string;
  /**
   * Whether we are running in an Edge runtime context.
   */
  isEdgeRuntime: boolean;
  /**
   * Process uptime in seconds (if available).
   */
  uptimeSeconds?: number;
}

/**
 * A single feature flag.
 */
export interface FeatureFlag {
  key: string; // e.g. "new_search", "bladebook_forum"
  enabled: boolean;
  /**
   * Optional description for admin UI.
   */
  description?: string;
  /**
   * Optional environment scoping.
   */
  envScope?: RuntimeEnv[];
  /**
   * Optional roll-out percentage (0–100).
   */
  rolloutPercentage?: number;
}

/**
 * Aggregated feature flag state for the current runtime.
 */
export interface FeatureFlagsState {
  env: RuntimeEnv;
  flags: FeatureFlag[];
  /**
   * ISO timestamp when the flags were last loaded/refreshed.
   */
  loadedAt: string;
}

/**
 * Result of a feature gate evaluation. This is what UI/components
 * actually care about.
 */
export interface FeatureGateResult {
  key: string;
  enabled: boolean;
  /**
   * Whether this feature is considered experimental.
   */
  experimental?: boolean;
  /**
   * Optional reason or note for logging.
   */
  reason?: string;
}

/**
 * System snapshot presented on admin/system pages.
 */
export interface SystemSnapshot {
  app: AppInfo;
  version: VersionInfo;
  runtime: SystemRuntimeInfo;
  flags: FeatureFlagsState;
  /**
   * Arbitrary extra metadata (e.g. region, host id, etc.).
   */
  meta?: Record<string, unknown>;
}
