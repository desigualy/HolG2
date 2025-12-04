// utils/searchParams.ts

/**
 * Utility helpers for working with search parameters across
 * Next.js app router, server components, and client components.
 */

export type NormalizedSearchParams = Record<string, string | string[]>;

export type SearchParamsInput =
  | URLSearchParams
  | string
  | Record<string, unknown>
  | null
  | undefined;

function fromUrlSearchParams(sp: URLSearchParams): NormalizedSearchParams {
  const result: NormalizedSearchParams = {};

  for (const [key, value] of sp.entries()) {
    if (Object.prototype.hasOwnProperty.call(result, key)) {
      const existing = result[key];
      if (Array.isArray(existing)) {
        existing.push(value);
      } else {
        result[key] = [existing, value];
      }
    } else {
      result[key] = value;
    }
  }

  return result;
}

function fromObject(input: Record<string, unknown>): NormalizedSearchParams {
  const result: NormalizedSearchParams = {};

  for (const [key, raw] of Object.entries(input)) {
    if (raw === null || raw === undefined) continue;

    if (Array.isArray(raw)) {
      const values = raw
        .map((v) => (v === null || v === undefined ? null : String(v)))
        .filter((v): v is string => v !== null);

      if (values.length === 1) {
        result[key] = values[0];
      } else if (values.length > 1) {
        result[key] = values;
      }
    } else if (typeof raw === 'boolean' || typeof raw === 'number' || typeof raw === 'string') {
      result[key] = String(raw);
    }
  }

  return result;
}

/**
 * Normalise various search param inputs into a stable object shape.
 *
 * This is safe to call on both server and client.
 */
export function normalizeSearchParams(input: SearchParamsInput): NormalizedSearchParams {
  if (!input) return {};

  if (typeof input === 'string') {
    return fromUrlSearchParams(new URLSearchParams(input));
  }

  if (input instanceof URLSearchParams) {
    return fromUrlSearchParams(input);
  }

  if (typeof input === 'object') {
    return fromObject(input as Record<string, unknown>);
  }

  return {};
}

export default normalizeSearchParams;
