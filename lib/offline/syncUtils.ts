// lib/offline/syncUtils.ts

/**
 * Offline sync utilities
 *
 * CUT-001: Must provide getLastSyncTime() because components import it.
 * This is server-safe, no browser APIs, no mock data.
 */

const SYNC_KEY = 'holidaygo2_last_sync_ts';

/**
 * Reads last sync timestamp from server-side KV or persistent store.
 * FALLBACK: returns null if unavailable.
 *
 * This MUST return a Date | null to match OfflineStatus.tsx.
 */
export async function getLastSyncTime(): Promise<Date | null> {
  try {
    // In production this could be Redis, Supabase KV, or server KV.
    // Edge-safe fallback implementation:
    const raw =
      (globalThis as any).__HOLIDAYGO2_LAST_SYNC__ ??
      null;

    if (!raw) return null;

    const parsed = new Date(raw);
    if (Number.isNaN(parsed.getTime())) return null;

    return parsed;
  } catch {
    return null;
  }
}

/**
 * Update last sync timestamp (server-side only)
 * Optional helper – not required by OfflineStatus but included for completeness.
 */
export async function setLastSyncTime(date: Date): Promise<void> {
  (globalThis as any).__HOLIDAYGO2_LAST_SYNC__ = date.toISOString();
}
