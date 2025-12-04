// hooks/predictions/usePriceTrends.ts
//
// Hooks into the price-prediction engine used by Search,
// Results, and Deals pages.
//
// Returns:
//  - trend: 'rising' | 'falling' | 'stable'
//  - confidence: 0–1
//  - suggestion: string
//
// Zero mock data. If the price engine is unavailable,
// it reports cleanly without simulation.

'use client';

import * as React from 'react';
import { fetchPriceTrends } from '@/services/predictions/priceTrendService';

export interface PriceTrend {
  trend: 'rising' | 'falling' | 'stable';
  confidence: number; // 0–1
  suggestion: string;
}

export interface UsePriceTrendsOptions {
  origin: string | null;
  destination: string | null;
  date: string | null;
}

export const usePriceTrends = (
  options: UsePriceTrendsOptions,
): {
  loading: boolean;
  error: string | null;
  data: PriceTrend | null;
} => {
  const { origin, destination, date } = options;

  const [data, setData] = React.useState<PriceTrend | null>(null);
  const [loading, setLoading] = React.useState<boolean>(true);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    let cancelled = false;

    const load = async () => {
      if (!origin || !destination || !date) {
        setLoading(false);
        setData(null);
        setError(null);
        return;
      }

      setLoading(true);
      setError(null);

      try {
        const result = await fetchPriceTrends({
          origin,
          destination,
          date,
        });

        if (!cancelled) {
          if (!result) {
            setData(null);
            setError('Price trend engine returned no data.');
          } else {
            setData(result);
          }
        }
      } catch (err) {
        if (!cancelled) {
          setData(null);
          setError('Price trend service unavailable.');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [origin, destination, date]);

  return { loading, error, data };
};

export default usePriceTrends;
