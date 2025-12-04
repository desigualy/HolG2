// services/dev.ts

/**
 * Dev and runtime environment service.
 *
 * Central place to:
 * - Normalise environment names
 * - Decide when debug tools/logging are allowed
 * - Expose diagnostics for UI banners and DogsBod-/status components
 *
 * This module is fully Edge-safe (no direct window/document access).
 */

export type RuntimeEnv = 'development' | 'test' | 'staging' | 'production';

export type LogLevel = 'silent' | 'error' | 'warn' | 'info' | 'debug';

export interface DevConfig {
  env: RuntimeEnv;
  nodeEnv: string;
  isEdgeRuntime: boolean;
  debugEnabled: boolean;
  devToolsEnabled: boolean;
  logLevel: LogLevel;
  showDevBanner: boolean;
  timestamp: string;
  notes: string[];
}

const NORMALISED_ENV: RuntimeEnv = normaliseRuntimeEnv(
  process.env.NEXT_PUBLIC_RUNTIME_ENV ??
    process.env.RUNTIME_ENV ??
    process.env.NODE_ENV ??
    'development'
);

const EDGE_RUNTIME =
  typeof process !== 'undefined' &&
  typeof process.env !== 'undefined' &&
  (process.env.NEXT_RUNTIME === 'edge' ||
    process.env.NEXT_TELEMETRY_DISABLED === '1' || // Next often sets this in edge workers
    process.env.VERCEL_REGION !== undefined);

/**
 * Internal helper to safely read env vars.
 */
function getEnv(name: string, fallback = ''): string {
  try {
    if (typeof process !== 'undefined' && process.env && name in process.env) {
      return process.env[name] ?? fallback;
    }
  } catch {
    // Edge/runtime environments can be picky – we fail closed and quiet.
  }
  return fallback;
}

/**
 * Normalise arbitrary env strings into our RuntimeEnv union.
 */
export function normaliseRuntimeEnv(raw: string): RuntimeEnv {
  const value = raw.toLowerCase().trim();

  if (value.startsWith('prod')) return 'production';
  if (value.startsWith('stag')) return 'staging';
  if (value === 'test' || value === 'testing' || value === 'ci') return 'test';
  return 'development';
}

/**
 * Decide log level based on env + explicit override.
 */
function resolveLogLevel(): LogLevel {
  const explicit = getEnv('NEXT_PUBLIC_LOG_LEVEL').toLowerCase().trim() as LogLevel;

  if (explicit && ['silent', 'error', 'warn', 'info', 'debug'].includes(explicit)) {
    return explicit;
  }

  switch (NORMALISED_ENV) {
    case 'production':
      return 'error';
    case 'staging':
      return 'warn';
    case 'test':
      return 'info';
    case 'development':
    default:
      return 'debug';
  }
}

/**
 * Static initial config snapshot.
 * This is cheap to compute and safe to reuse.
 */
const BASE_CONFIG: DevConfig = {
  env: NORMALISED_ENV,
  nodeEnv: getEnv('NODE_ENV', 'development'),
  isEdgeRuntime: EDGE_RUNTIME,
  debugEnabled: NORMALISED_ENV !== 'production',
  devToolsEnabled:
    getEnv('NEXT_PUBLIC_ENABLE_DEVTOOLS', '').toLowerCase().trim() === 'true' ||
    NORMALISED_ENV === 'development',
  logLevel: resolveLogLevel(),
  showDevBanner:
    getEnv('NEXT_PUBLIC_SHOW_DEV_BANNER', '').toLowerCase().trim() === 'true' ||
    (NORMALISED_ENV !== 'production' && NORMALISED_ENV !== 'staging'),
  timestamp: new Date().toISOString(),
  notes: [],
};

/**
 * Return a fresh DevConfig snapshot.
 * Optionally override specific fields.
 */
export function getDevConfig(overrides: Partial<DevConfig> = {}): DevConfig {
  return {
    ...BASE_CONFIG,
    timestamp: new Date().toISOString(),
    ...overrides,
  };
}

/**
 * Simple helpers used across the app for gating dev-only behaviour.
 */
export function isDevelopment(): boolean {
  return BASE_CONFIG.env === 'development';
}

export function isProduction(): boolean {
  return BASE_CONFIG.env === 'production';
}

export function isStaging(): boolean {
  return BASE_CONFIG.env === 'staging';
}

export function isTest(): boolean {
  return BASE_CONFIG.env === 'test';
}

export function isEdge(): boolean {
  return BASE_CONFIG.isEdgeRuntime;
}

/**
 * Whether verbose debug logging is permitted.
 */
export function isDebugEnabled(): boolean {
  return BASE_CONFIG.debugEnabled && BASE_CONFIG.logLevel === 'debug';
}

/**
 * Centralised logging helper that obeys log level rules.
 * This allows easy future rerouting to remote logging without
 * touching all call sites.
 */
export function logDev(
  level: LogLevel,
  message: string,
  details?: Record<string, unknown>
): void {
  const current = BASE_CONFIG.logLevel;

  if (current === 'silent') return;

  const priority: Record<LogLevel, number> = {
    silent: 0,
    error: 1,
    warn: 2,
    info: 3,
    debug: 4,
  };

  if (priority[level] > priority[current]) {
    return;
  }

  const payload = {
    message,
    details,
    env: BASE_CONFIG.env,
    isEdge: BASE_CONFIG.isEdgeRuntime,
    ts: new Date().toISOString(),
  };

  // eslint-disable-next-line no-console
  switch (level) {
    case 'error':
      console.error('[DEV][ERROR]', payload);
      break;
    case 'warn':
      console.warn('[DEV][WARN]', payload);
      break;
    case 'info':
      console.info('[DEV][INFO]', payload);
      break;
    case 'debug':
      console.debug('[DEV][DEBUG]', payload);
      break;
    default:
      break;
  }
}

/**
 * Lightweight guard for blocks of code that MUST NOT run in production.
 * In production, this becomes a no-op. In dev/test, it will log a warning
 * if the block is executed.
 */
export function devOnly(label: string, fn: () => void): void {
  if (isProduction()) {
    return;
  }

  logDev('warn', `Executing devOnly block: ${label}`);
  fn();
}

/**
 * Convenience function for showing a "dev mode" banner in UI components.
 */
export function getDevBannerMessage(): string | null {
  const config = getDevConfig();
  if (!config.showDevBanner) return null;

  const envLabel = config.env.toUpperCase();
  const runtime = config.isEdgeRuntime ? 'EDGE' : 'NODE';

  return `ENV: ${envLabel} · RUNTIME: ${runtime} · LOG: ${config.logLevel.toUpperCase()}`;
}
