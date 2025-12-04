/**
 * Tiny process‑local cache abstraction with TTL support.
 */
export interface CacheEntry<T = unknown> {
  value: T;
  expiresAt?: number;
}

const cache = new Map<string, CacheEntry>();

export function cacheSet<T>(key: string, value: T, ttlMs?: number): void {
  cache.set(key, {
    value,
    expiresAt: ttlMs ? Date.now() + ttlMs : undefined,
  });
}

export function cacheGet<T = unknown>(key: string): T | undefined {
  const entry = cache.get(key);
  if (!entry) return undefined;
  if (entry.expiresAt && entry.expiresAt < Date.now()) {
    cache.delete(key);
    return undefined;
  }
  return entry.value as T;
}
