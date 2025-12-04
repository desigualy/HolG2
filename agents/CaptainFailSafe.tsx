// agents/CaptainFailSafe.tsx
/**
 * Captain F@il-Safe agent (runtime-agnostic).
 *
 * This module exposes:
 * - A default function `useCaptainFailSafe` used by client hooks to register recovery points.
 * - Static methods on the default export used by server-side middleware and services:
 *   - triggerRecovery(code, context?)
 *   - handleAuthFailure(req, error)
 *   - handleCriticalFailure(req, error)
 *   - handleFailure(req, error, soulprint?)
 *   - handleModerationFailure(post)
 *   - logEvent(event, payload?)
 *   - handleError(code, error)
 *
 * All implementations are defensive and side-effect–minimal:
 * they log to console and, where needed, return a Web Response.
 */

export interface RecoveryPointConfig {
  key: string;
  context?: string;
}

export interface RegisterRecoveryPointOptions {
  meta?: Record<string, any>;
}

export interface RecoveryPoint {
  key: string;
  context?: string;
  createdAt: string;
  meta?: Record<string, any>;
}

export interface CaptainFailSafeHookResult {
  registerRecoveryPoint: (options?: RegisterRecoveryPointOptions) => void;
}

const GLOBAL_KEY = '__CAPTAIN_FAILSAFE_RECOVERY__';

function getStore(): RecoveryPoint[] {
  try {
    const g = globalThis as any;
    if (!g[GLOBAL_KEY]) {
      g[GLOBAL_KEY] = [];
    }
    return g[GLOBAL_KEY] as RecoveryPoint[];
  } catch {
    return [];
  }
}

function pushRecoveryPoint(point: RecoveryPoint): void {
  try {
    const store = getStore();
    store.push(point);
  } catch {
    // swallow – Captain F@il-Safe must never crash the app
  }
}

/**
 * Default export: lightweight hook-style helper.
 *
 * In client code it is called as a function:
 *   const { registerRecoveryPoint } = useCaptainFailSafe({ key });
 *
 * In server code it is treated as an object via `as any` and its
 * static methods are used directly.
 */
function useCaptainFailSafe(config: RecoveryPointConfig): CaptainFailSafeHookResult {
  const { key, context } = config;

  const registerRecoveryPoint = (options?: RegisterRecoveryPointOptions) => {
    const point: RecoveryPoint = {
      key,
      context,
      createdAt: new Date().toISOString(),
      meta: options?.meta,
    };
    pushRecoveryPoint(point);
    try {
      // Minimal diagnostic output – avoids spamming logs but keeps traceability
      if (typeof console !== 'undefined') {
        console.info?.('[CaptainFailSafe] Recovery point registered', point);
      }
    } catch {
      // ignore logging failures
    }
  };

  // Register an initial recovery point on construction
  registerRecoveryPoint();

  return { registerRecoveryPoint };
}

// ----------------------------------------------------------------------------
// Static helpers used by middleware and services (attached to the function)
// ----------------------------------------------------------------------------

function makeResponse(message: string, status: number): Response {
  // Standard Web Response is available in both Edge and browser runtimes.
  return new Response(message, { status });
}

function triggerRecovery(code: string, context?: string): void {
  try {
    if (typeof console !== 'undefined') {
      console.error?.('[CaptainFailSafe] Recovery triggered', { code, context });
    }
    const point: RecoveryPoint = {
      key: code,
      context,
      createdAt: new Date().toISOString(),
    };
    pushRecoveryPoint(point);
  } catch {
    // never throw
  }
}

function handleAuthFailure(req: any, error: unknown): Response {
  try {
    if (typeof console !== 'undefined') {
      console.error?.('[CaptainFailSafe] Auth failure', { url: req?.url, error });
    }
  } catch {
    // ignore
  }
  return makeResponse('Authentication error', 500);
}

function handleCriticalFailure(req: any, error: unknown): Response {
  try {
    if (typeof console !== 'undefined') {
      console.error?.('[CaptainFailSafe] Critical failure', { url: req?.url, error });
    }
  } catch {
    // ignore
  }
  return makeResponse('System temporarily unavailable', 503);
}

function handleFailure(req: any, error: unknown, soulprint?: unknown): Response {
  try {
    if (typeof console !== 'undefined') {
      console.error?.('[CaptainFailSafe] Failure', {
        url: req?.url,
        error,
        soulprint,
      });
    }
  } catch {
    // ignore
  }
  return makeResponse('Request failed', 500);
}

function handleModerationFailure(post: unknown): void {
  try {
    if (typeof console !== 'undefined') {
      console.warn?.('[CaptainFailSafe] Moderation failure', { post });
    }
  } catch {
    // ignore
  }
}

function logEvent(event: string, payload?: unknown): void {
  try {
    if (typeof console !== 'undefined') {
      console.info?.('[CaptainFailSafe] Event', { event, payload });
    }
  } catch {
    // ignore
  }
}

function handleError(code: string, error: unknown): void {
  try {
    if (typeof console !== 'undefined') {
      console.error?.('[CaptainFailSafe] Error', { code, error });
    }
  } catch {
    // ignore
  }
}

// Attach static methods
;(useCaptainFailSafe as any).triggerRecovery = triggerRecovery;
;(useCaptainFailSafe as any).handleAuthFailure = handleAuthFailure;
;(useCaptainFailSafe as any).handleCriticalFailure = handleCriticalFailure;
;(useCaptainFailSafe as any).handleFailure = handleFailure;
;(useCaptainFailSafe as any).handleModerationFailure = handleModerationFailure;
;(useCaptainFailSafe as any).logEvent = logEvent;
;(useCaptainFailSafe as any).handleError = handleError;

export default useCaptainFailSafe;
