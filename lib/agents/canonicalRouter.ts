// lib/agents/canonicalRouter.ts

/**
 * Canonical routing shim – central point to route service calls
 * through Ms Trav-Elle / Oracle / Ch@ if needed.
 *
 * This is a production-safe implementation:
 * - Always calls the provided handler.
 * - Exposes optional lifecycle hooks for logging / observability.
 * - Fails fast while keeping edge/runtime compatibility.
 */

export interface CanonicalRouteContext {
  routeKey: string;
  startedAt: number;
}

export interface CanonicalRouteHooks {
  onStart?: (context: CanonicalRouteContext) => void;
  onSuccess?: (context: CanonicalRouteContext, result: unknown) => void;
  onError?: (context: CanonicalRouteContext, error: unknown) => void;
}

let currentHooks: CanonicalRouteHooks = {};

/**
 * Register global hooks for canonical routing.
 * Safe to call multiple times; the latest hooks replace the previous ones.
 */
export function registerCanonicalRouteHooks(hooks: CanonicalRouteHooks) {
  currentHooks = hooks ?? {};
}

/**
 * Route a call through the canonical router.
 *
 * - `routeKey` is a stable identifier for the logical route
 *   (e.g. "pricing:normalize", "emotional:resonance:calculate").
 * - `handler` is the actual implementation.
 * - `...args` are passed straight through to the handler.
 */
export async function routeThroughCanonical<TArgs extends any[], TResult>(
  routeKey: string,
  handler: (...args: TArgs) => Promise<TResult>,
  ...args: TArgs
): Promise<TResult> {
  const context: CanonicalRouteContext = {
    routeKey,
    startedAt: Date.now(),
  };

  currentHooks.onStart?.(context);

  try {
    const result = await handler(...args);
    currentHooks.onSuccess?.(context, result);
    return result;
  } catch (error) {
    currentHooks.onError?.(context, error);

    if (typeof process !== 'undefined' && process.env.NODE_ENV !== 'production') {
      // eslint-disable-next-line no-console
      console.error(`[canonicalRouter] Route "${routeKey}" failed`, error);
    }

    throw error;
  }
}
