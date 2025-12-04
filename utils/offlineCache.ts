// utils/offlineCache.ts
//
// Thin, SSR-safe wrapper around localStorage for small,
// emotionally-tagged offline entries. Heavier logic lives
// in lib/offlineCache; this is UI/runtime friendly.

export type OfflineCacheMeta = {
  ttlMs?: number;            // Time-to-live in ms
  createdAt: number;         // Epoch ms
  lastAccessed: number;      // Epoch ms
};

export type OfflineCacheEntry<T = unknown> = {
  value: T;
  meta: OfflineCacheMeta;
};

export type StoreLocalOptions = {
  ttlMs?: number;
};

const PREFIX = 'pantheon_offline:';

const isBrowser = (): boolean =>
  typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';

const now = (): number => Date.now();

const buildKey = (key: string): string => `${PREFIX}${key}`;

const safeParse = <T = unknown>(raw: string | null): OfflineCacheEntry<T> | null => {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as OfflineCacheEntry<T>;
    if (!parsed || typeof parsed !== 'object') return null;
    if (!parsed.meta || typeof parsed.meta.createdAt !== 'number') return null;
    return parsed;
  } catch {
    return null;
  }
};

/**
 * Store a value locally with optional TTL.
 * No-ops on server or if storage is unavailable.
 */
export const storeLocal = <T = unknown>(
  key: string,
  value: T,
  options: StoreLocalOptions = {}
): void => {
  if (!isBrowser()) return;

  const entry: OfflineCacheEntry<T> = {
    value,
    meta: {
      ttlMs: options.ttlMs,
      createdAt: now(),
      lastAccessed: now(),
    },
  };

  try {
    window.localStorage.setItem(buildKey(key), JSON.stringify(entry));
  } catch {
    // Swallow storage quota / permission issues by design.
  }
};

/**
 * Retrieve a value from offline cache.
 * If expired, entry is removed and null is returned.
 */
export const getLocal = <T = unknown>(key: string): T | null => {
  if (!isBrowser()) return null;

  const storageKey = buildKey(key);
  const raw = window.localStorage.getItem(storageKey);
  const entry = safeParse<T>(raw);

  if (!entry) {
    return null;
  }

  const { ttlMs, createdAt } = entry.meta;
  const nowMs = now();

  if (typeof ttlMs === 'number' && ttlMs > 0 && nowMs - createdAt > ttlMs) {
    // Entry expired – clean up.
    try {
      window.localStorage.removeItem(storageKey);
    } catch {
      // ignore
    }
    return null;
  }

  // Update lastAccessed
  entry.meta.lastAccessed = nowMs;
  try {
    window.localStorage.setItem(storageKey, JSON.stringify(entry));
  } catch {
    // ignore
  }

  return entry.value as T;
};

/**
 * Clear a single key or all Pantheon offline entries.
 */
export const clearLocal = (key?: string): void => {
  if (!isBrowser()) return;

  try {
    if (key) {
      window.localStorage.removeItem(buildKey(key));
      return;
    }

    // Clear all keys under our prefix
    const toRemove: string[] = [];
    for (let i = 0; i < window.localStorage.length; i++) {
      const storageKey = window.localStorage.key(i);
      if (storageKey && storageKey.startsWith(PREFIX)) {
        toRemove.push(storageKey);
      }
    }
    toRemove.forEach(k => window.localStorage.removeItem(k));
  } catch {
    // ignore
  }
};

export default {
  storeLocal,
  getLocal,
  clearLocal,
};
