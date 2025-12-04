// utils/sessionUtils.ts

/**
 * Lightweight helpers for storing session-related state in web storage.
 *
 * These functions are safe to import in SSR/edge contexts: they no-op
 * when `window` is not available.
 */

export type SessionStorageTarget = 'session' | 'local';

export interface SaveSessionOptions {
  storage?: SessionStorageTarget;
  ttlMs?: number; // optional time-to-live in milliseconds
}

interface StoredPayload<T> {
  value: T;
  expiresAt?: number;
}

function getStorage(target: SessionStorageTarget): Storage | null {
  if (typeof window === 'undefined') return null;

  return target === 'local' ? window.localStorage : window.sessionStorage;
}

/**
 * Save arbitrary JSON-serialisable state under a given key.
 *
 * Returns true if persisted, false if storage was unavailable.
 */
export function saveSessionState<T>(
  key: string,
  value: T,
  options: SaveSessionOptions = {}
): boolean {
  const storage = getStorage(options.storage ?? 'session');
  if (!storage) return false;

  const payload: StoredPayload<T> = {
    value,
    expiresAt: options.ttlMs ? Date.now() + options.ttlMs : undefined,
  };

  try {
    storage.setItem(key, JSON.stringify(payload));
    return true;
  } catch {
    // Swallow quota/serialisation errors – session persistence isn't critical.
    return false;
  }
}

/**
 * Load state previously stored with `saveSessionState`.
 * Returns null on missing/expired/invalid data.
 */
export function loadSessionState<T>(
  key: string,
  options: { storage?: SessionStorageTarget } = {}
): T | null {
  const storage = getStorage(options.storage ?? 'session');
  if (!storage) return null;

  const raw = storage.getItem(key);
  if (!raw) return null;

  try {
    const payload = JSON.parse(raw) as StoredPayload<T>;

    if (payload.expiresAt && payload.expiresAt < Date.now()) {
      storage.removeItem(key);
      return null;
    }

    return payload.value;
  } catch {
    storage.removeItem(key);
    return null;
  }
}

/**
 * Remove stored state for a key.
 */
export function clearSessionState(
  key: string,
  options: { storage?: SessionStorageTarget } = {}
): void {
  const storage = getStorage(options.storage ?? 'session');
  if (!storage) return;
  storage.removeItem(key);
}

// For backwards compatibility with the original stub signature.
export default saveSessionState;
