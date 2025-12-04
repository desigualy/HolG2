// types/dev.d.ts
//
// Development / diagnostics configuration types for HolidayGo2.
// Purely type-level – no runtime implementation here.

/**
 * Runtime environment flavour.
 */
export type RuntimeEnv = 'development' | 'test' | 'staging' | 'production';

/**
 * Log verbosity used by logger / monitoring.
 */
export type LogLevel = 'silent' | 'error' | 'warn' | 'info' | 'debug' | 'trace';

/**
 * Top-level dev configuration object shared between:
 * - services/dev.ts
 * - middleware diagnostics
 * - admin tooling / health endpoints
 */
export interface DevConfig {
  env: RuntimeEnv;
  nodeEnv: string;
  isEdgeRuntime: boolean;
  debugEnabled: boolean;
  devToolsEnabled: boolean;
  logLevel: LogLevel;
  showDevBanner: boolean;
  showExperimentalFlags: boolean;
  timestamp: string; // ISO date-time when the config snapshot was built
  notes: string[];
}

/**
 * Result of a dev/health diagnostics pass.
 */
export interface DevDiagnostics {
  config: DevConfig;
  issues: string[];
  hasBlockingIssue: boolean;
  /**
   * Millisecond timings for notable checks (Supabase, LLM, etc.).
   */
  timings?: Record<string, number>;
}
