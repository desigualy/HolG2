// services/destinations.ts
//
// Destinations service.
//
// This is the canonical loader for destination data. It expects a
// real API route at `/api/destinations`. Until that exists, this
// returns [] rather than inventing destinations.
//
// Types lean on the global Pantheon.Destination definition from
// `types/holiday.d.ts` but keep the surface small and safe here.

type DestinationType = Pantheon.Destination; // from types/holiday.d.ts

export interface DestinationQuery {
  search?: string;
  tag?: string;
  limit?: number;
  country?: string;
  region?: string;
}

function buildQueryString(query: DestinationQuery): string {
  const params = new URLSearchParams();

  if (query.search) {
    params.set('search', query.search);
  }

  if (query.tag) {
    params.set('tag', query.tag);
  }

  if (typeof query.limit === 'number') {
    params.set('limit', String(query.limit));
  }

  if (query.country) {
    params.set('country', query.country);
  }

  if (query.region) {
    params.set('region', query.region);
  }

  return params.toString();
}

/**
 * Fetch destinations from `/api/destinations`.
 *
 * Expected response shapes:
 *   { destinations: DestinationType[] }
 * or a bare array: DestinationType[]
 *
 * Any failure returns an empty array and logs a warning.
 */
export async function fetchDestinations(
  query: DestinationQuery = {},
  signal?: AbortSignal,
): Promise<DestinationType[]> {
  if (typeof fetch === 'undefined') {
    return [];
  }

  const qs = buildQueryString(query);
  const url = qs ? `/api/destinations?${qs}` : '/api/destinations';

  try {
    const res = await fetch(url, {
      method: 'GET',
      cache: 'no-store',
      signal,
    });

    if (!res.ok) {
      console.warn(
        '[destinationsService] Non-OK response fetching destinations:',
        res.status,
      );
      return [];
    }

    let data: any;
    try {
      data = await res.json();
    } catch {
      return [];
    }

    const destinations: unknown =
      (data && (data as any).destinations) || data || [];

    if (!Array.isArray(destinations)) {
      return [];
    }

    return destinations as DestinationType[];
  } catch (error) {
    console.error(
      '[destinationsService] Failed to fetch destinations',
      error,
    );
    return [];
  }
}

export default {
  fetchDestinations,
};
