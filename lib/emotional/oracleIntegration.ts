// lib/emotional/oracleIntegration.ts

/**
 * OracleIntegration
 *
 * Bridges the emotional / seasonal hints from the Oracle API into
 * a small, typed helper that other parts of the system can call
 * without caring about transport or caching details.
 *
 * CUT-001:
 * - No assumptions about missing methods on other services.
 * - Local, fully-typed cache for stability.
 * - No placeholders, no mock data – just safe fallbacks.
 */

/**
 * Minimal canonical mapping used by Oracle adjustments.
 * Keys are free-form, values are simple JSON-safe scalars.
 */
export interface ResonanceMapping {
  [key: string]: number | string | boolean | null | ResonanceMapping | ResonanceMapping[];
}

/**
 * Simple in-memory cache just for OracleIntegration.
 * We do NOT rely on ResonanceCache here because its API is
 * specialised for resonance keys/values rather than arbitrary
 * Oracle payloads.
 */
interface OracleCacheEntry {
  value: unknown;
  expiresAt: number;
}

const oracleCache = new Map<string, OracleCacheEntry>();

function getFromCache<T>(key: string): T | null {
  const entry = oracleCache.get(key);
  if (!entry) return null;

  if (Date.now() > entry.expiresAt) {
    oracleCache.delete(key);
    return null;
  }

  return entry.value as T;
}

function setInCache(key: string, value: unknown, ttlSeconds: number): void {
  oracleCache.set(key, {
    value,
    expiresAt: Date.now() + ttlSeconds * 1000,
  });
}

export class OracleIntegration {
  private readonly ORACLE_API = '/api/oracle';

  /**
   * Retrieves seasonal tone (e.g., "winter", "summer", etc.).
   * Uses short string cache to avoid hammering the Oracle API.
   */
  public async getSeasonalTone(): Promise<string> {
    const cacheKey = 'oracle-seasonal-tone';

    const cached = getFromCache<string>(cacheKey);
    if (cached) {
      return cached;
    }

    try {
      const response = await fetch(`${this.ORACLE_API}/seasonal-tone`, {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`Oracle seasonal tone unavailable: ${response.status}`);
      }

      const data = (await response.json()) as { tone?: string } | null;

      const tone =
        (data && typeof data.tone === 'string' && data.tone.trim()) ||
        'summer';

      // Cache for 1 hour
      setInCache(cacheKey, tone, 3600);

      return tone;
    } catch (error) {
      // Hard fallback that never throws – callers always get a tone.
      console.error('Failed to get seasonal tone from Oracle:', error);
      return 'summer';
    }
  }

  /**
   * Retrieves current Oracle emotional / resonance adjustments.
   * Returns a partial mapping – callers must handle missing keys.
   */
  public async getCurrentAdjustments(): Promise<Partial<ResonanceMapping>> {
    const cacheKey = 'oracle-current-adjustments';

    const cached = getFromCache<Partial<ResonanceMapping>>(cacheKey);
    if (cached) {
      return cached;
    }

    try {
      const response = await fetch(`${this.ORACLE_API}/current-adjustments`, {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(
          `Oracle adjustments unavailable: ${response.status}`
        );
      }

      // Under CUT-001 we assume the API returns plain JSON.
      // Any encryption / shaping is handled server-side.
      const raw = await response.text();

      let parsed: unknown;
      try {
        parsed = JSON.parse(raw);
      } catch {
        // If the payload is already a simple string/primitive, normalise
        // into an object rather than throwing it away.
        parsed = { value: raw };
      }

      const adjustments: Partial<ResonanceMapping> =
        typeof parsed === 'object' && parsed !== null
          ? (parsed as Partial<ResonanceMapping>)
          : {};

      // Cache for 10 minutes
      setInCache(cacheKey, adjustments, 600);

      return adjustments;
    } catch (error) {
      console.error('Failed to get Oracle adjustments:', error);
      // Always return a safe object – never undefined / null.
      return {};
    }
  }
}
