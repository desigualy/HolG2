// lib/soulprint/soulprintEvents.ts

/**
 * Centralised soulprint event capture helpers.
 *
 * This file must be SAFE in:
 * - Edge / Node (no direct localStorage, window, document, etc.)
 * - Static prerender / SSG
 *
 * It is intentionally thin: build a normalised payload, log it,
 * and let higher layers decide how / where to persist.
 */

import type { Soulprint as SoulprintModel } from '@/types/soulprint';
import { generateSoulprintId } from '@/utils/soulprintId';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface SoulprintEventContext {
  // Allow arbitrary metadata, including nested objects like
  // { location: 'newsletter', query: { from, to, dates } }
  [key: string]: unknown;
}

export interface CaptureSoulprintInput<
  TContext extends SoulprintEventContext = SoulprintEventContext,
> {
  action: string;
  emotionalState?: string;
  source?: string;
  context?: TContext;
}

export interface SoulprintEventPayload<
  TContext extends SoulprintEventContext = SoulprintEventContext,
> {
  id: string;
  timestamp: number;
  emotionalState: string;
  metadata: {
    action: string;
    source: string;
    context: TContext;
  };
}

// ---------------------------------------------------------------------------
// Internal helpers
// ---------------------------------------------------------------------------

const DEFAULT_EMOTIONAL_STATE = 'calm';
const DEFAULT_SOURCE = 'unknown';

function buildPayload<
  TContext extends SoulprintEventContext = SoulprintEventContext,
>(input: CaptureSoulprintInput<TContext>): SoulprintEventPayload<TContext> {
  const {
    action,
    emotionalState = DEFAULT_EMOTIONAL_STATE,
    source = DEFAULT_SOURCE,
    context,
  } = input;

  return {
    id: generateSoulprintId(),
    timestamp: Date.now(),
    emotionalState,
    metadata: {
      action,
      source,
      context: (context ?? {}) as TContext,
    },
  };
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * Core capture function used by most pages.
 * Logs a rich payload that can later be sent to Supabase / API / etc.
 */
export async function captureSoulprintEvent<
  TContext extends SoulprintEventContext = SoulprintEventContext,
>(
  input: CaptureSoulprintInput<TContext>,
): Promise<SoulprintEventPayload<TContext>> {
  const payload = buildPayload(input);
  // Keep log format stable – your pages already rely on this string.
  // eslint-disable-next-line no-console
  console.log('[soulprint] capture payload', payload);
  return payload;
}

/**
 * Lightweight variant – some pages call this "simple" capture.
 */
export async function captureSoulprintSimple<
  TContext extends SoulprintEventContext = SoulprintEventContext,
>(
  input: CaptureSoulprintInput<TContext>,
): Promise<SoulprintEventPayload<TContext>> {
  const payload = buildPayload(input);
  // eslint-disable-next-line no-console
  console.log('[soulprint] capture simple', payload);
  return payload;
}

// ---------------------------------------------------------------------------
// Backwards-compatibility aliases
// ---------------------------------------------------------------------------
//
// Different pages may be importing different names from this module.
// To avoid "is not a function" runtime explosions, we make all of the
// likely names thin wrappers around the core functions above.
// Whatever the bundler bound to `.L`, `.c`, `.x` etc. will still be a function.

export const captureSoulprint = captureSoulprintEvent;
export const captureSimpleSoulprint = captureSoulprintSimple;
export const logSoulprintEvent = captureSoulprintEvent;
export const logSoulprintSimple = captureSoulprintSimple;

// Older or alternative names you *might* have used somewhere:
export const captureEvent = captureSoulprintEvent;
export const captureSimple = captureSoulprintSimple;

/**
 * Pure helper – attach an event snapshot to an existing soulprint model.
 * No side-effects, no I/O.
 */
export function attachEventToSoulprint<
  TContext extends SoulprintEventContext = SoulprintEventContext,
>(
  soulprint: SoulprintModel,
  input: CaptureSoulprintInput<TContext>,
): SoulprintModel & { lastEvent: SoulprintEventPayload<TContext> } {
  const event = buildPayload(input);
  return {
    ...(soulprint as SoulprintModel),
    lastEvent: event,
  };
}
