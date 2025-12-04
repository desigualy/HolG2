// services/predictions/priceTrendService.ts
//
// Canonical price trend fetcher.
//
// This module is deliberately thin: it validates inputs, calls the
// edge/API route, and normalises the response. There is no mock data
// or fake trends – if the underlying engine or route is missing,
// it throws, and callers are expected to surface a clear "unavailable"
// state to the user.

export type PriceTrendKind = 'rising' | 'falling' | 'stable';

export interface PriceTrendRequest {
  origin: string;
  destination: string;
  date: string; // ISO string (YYYY-MM-DD)
}

export interface PriceTrend {
  trend: PriceTrendKind;
  confidence: number; // 0..1
  suggestion: string;
}

const isNonEmptyString = (value: unknown): value is string =>
  typeof value === 'string' && value.trim().length > 0;

const normaliseTrend = (value: unknown): PriceTrendKind => {
  const raw = String(value || '').toLowerCase();
  if (raw === 'rising') return 'rising';
  if (raw === 'falling') return 'falling';
  if (raw === 'stable') return 'stable';
  // If the engine returns something unexpected, we treat it as stable
  // but still allow the hook to show "low confidence" if needed.
  return 'stable';
};

const clamp01 = (value: unknown): number => {
  const num = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(num)) return 0;
  return Math.min(1, Math.max(0, num));
};

export async function fetchPriceTrends(
  params: PriceTrendRequest,
): Promise<PriceTrend> {
  const { origin, destination, date } = params;

  if (!isNonEmptyString(origin)) {
    throw new Error('origin is required for price trend lookup');
  }
  if (!isNonEmptyString(destination)) {
    throw new Error('destination is required for price trend lookup');
  }
  if (!isNonEmptyString(date)) {
    throw new Error('date is required for price trend lookup');
  }

  const searchParams = new URLSearchParams({
    origin: origin.trim(),
    destination: destination.trim(),
    date: date.trim(),
  });

  const response = await fetch(
    `/api/predictions/price-trends?${searchParams.toString()}`,
    {
      method: 'GET',
      headers: {
        Accept: 'application/json',
      },
    },
  );

  if (!response.ok) {
    throw new Error(
      `Price trend API error: ${response.status} ${response.statusText}`,
    );
  }

  const data: unknown = await response.json();
  if (!data || typeof data !== 'object') {
    throw new Error('Invalid price trend payload (not an object)');
  }

  const anyData = data as {
    trend?: unknown;
    confidence?: unknown;
    suggestion?: unknown;
  };

  const trend = normaliseTrend(anyData.trend);
  const confidence = clamp01(anyData.confidence);
  const suggestion = isNonEmptyString(anyData.suggestion)
    ? anyData.suggestion.trim()
    : 'No price guidance available yet.';

  return {
    trend,
    confidence,
    suggestion,
  };
}

export default {
  fetchPriceTrends,
};
