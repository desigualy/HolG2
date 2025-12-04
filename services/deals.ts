// services/deals.ts
//
// Travel deals service.
//
// This is the canonical place to load deal data for any Deals UI.
// It expects a real API route at `/api/deals` to provide the data.
// Until that exists, this will return an empty array instead of
// pretending there are deals (no mock data).

export type DealTheme =
  | 'family'
  | 'cityBreak'
  | 'solo'
  | 'reset'
  | 'romantic'
  | string;

export type DealEmotionalFit =
  | 'gentle'
  | 'balanced'
  | 'high-energy'
  | 'reset'
  | string;

export interface TravelDeal {
  id: string;
  title: string;
  subtitle?: string;
  location: string;
  priceFrom: number;
  nights: number;
  theme: DealTheme;
  tags: string[];
  emotionalFit: DealEmotionalFit;
  imageUrl?: string;
  currency?: string; // default GBP if omitted
  [key: string]: unknown;
}

export interface DealsQuery {
  theme?: DealTheme | 'all';
  emotionalFit?: DealEmotionalFit | 'all';
  maxPrice?: number;
  nights?: number;
  limit?: number;
  tags?: string[];
}

function buildQueryString(query: DealsQuery): string {
  const params = new URLSearchParams();

  if (query.theme && query.theme !== 'all') {
    params.set('theme', String(query.theme));
  }

  if (query.emotionalFit && query.emotionalFit !== 'all') {
    params.set('fit', String(query.emotionalFit));
  }

  if (typeof query.maxPrice === 'number') {
    params.set('maxPrice', String(query.maxPrice));
  }

  if (typeof query.nights === 'number') {
    params.set('nights', String(query.nights));
  }

  if (typeof query.limit === 'number') {
    params.set('limit', String(query.limit));
  }

  if (Array.isArray(query.tags) && query.tags.length > 0) {
    for (const tag of query.tags) {
      params.append('tag', tag);
    }
  }

  return params.toString();
}

/**
 * Fetch live travel deals from the `/api/deals` endpoint.
 *
 * The endpoint is expected to return either:
 *   { deals: TravelDeal[] }
 * or a bare array: TravelDeal[]
 *
 * In all failure cases, this returns [] and logs a warning.
 */
export async function fetchTravelDeals(
  query: DealsQuery = {},
  signal?: AbortSignal,
): Promise<TravelDeal[]> {
  if (typeof fetch === 'undefined') {
    return [];
  }

  const qs = buildQueryString(query);
  const url = qs ? `/api/deals?${qs}` : '/api/deals';

  try {
    const res = await fetch(url, {
      method: 'GET',
      cache: 'no-store',
      signal,
    });

    if (!res.ok) {
      console.warn(
        '[dealsService] Non-OK response fetching deals:',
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

    const deals: unknown =
      (data && (data as any).deals) || data || [];

    if (!Array.isArray(deals)) {
      return [];
    }

    return deals as TravelDeal[];
  } catch (error) {
    console.error('[dealsService] Failed to fetch travel deals', error);
    return [];
  }
}

export default {
  fetchTravelDeals,
};
