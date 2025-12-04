// components/deals/usePricePrediction.ts
import { useState, useEffect, useCallback, useMemo } from 'react';
import { useEmotionalResonance } from '../../hooks/emotional/useEmotionalResonance';
import { useCognitiveLoad } from '../../hooks/cognitive/useCognitiveLoad';
import {
  fetchPricePrediction,
  type PricePrediction as ServicePricePrediction,
} from '../../lib/predict';
import { formatCurrency } from '../../lib/utils';

interface PredictionConfig {
  maxHistoryDays?: number;
  forecastDays?: number;
  method?: 'linear' | 'exponential';
  confidenceLevel?: number;
}

interface PriceForecastPoint {
  date: Date;
  predictedPrice: number;
  minPredicted?: number;
  maxPredicted?: number;
  confidence?: number; // 0–1
}

interface PredictionResult {
  predictions: PriceForecastPoint[];
  loading: boolean;
  error: string | null;
  refetch: () => void;
  currentPrice: number;
  priceDifference: number;
  percentageDifference: number;
  trendDirection: 'up' | 'down' | 'stable';
}

const DEFAULT_CONFIG: PredictionConfig = {
  maxHistoryDays: 90,
  forecastDays: 14,
  method: 'exponential',
  confidenceLevel: 0.8,
};

export const usePricePrediction = (
  dealId: string,
  currentPrice: number,
  config: PredictionConfig = {}
): PredictionResult => {
  const { emotionalState } = useEmotionalResonance();
  const { cognitiveLoad } = useCognitiveLoad();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [servicePrediction, setServicePrediction] =
    useState<ServicePricePrediction | null>(null);

  const mergedConfig = useMemo(
    () => ({
      ...DEFAULT_CONFIG,
      ...config,
    }),
    [config]
  );

  const fetchPrediction = useCallback(async () => {
    // Respect very high cognitive load – don’t hammer the user or the system.
    if (cognitiveLoad > 0.9) {
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const prediction = await fetchPricePrediction({
        dealId,
        currentPrice,
        maxHistoryDays: mergedConfig.maxHistoryDays,
        forecastDays: mergedConfig.forecastDays,
        method: mergedConfig.method,
        confidenceLevel: mergedConfig.confidenceLevel,
        emotionalContext: emotionalState,
        cognitiveLoad,
      });

      setServicePrediction(prediction);
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error('usePricePrediction: fetch failed', err);
      setError('Failed to load price prediction. Please try again later.');
    } finally {
      setLoading(false);
    }
  }, [dealId, currentPrice, mergedConfig, emotionalState, cognitiveLoad]);

  useEffect(() => {
    fetchPrediction();
  }, [fetchPrediction]);

  const predictions: PriceForecastPoint[] = useMemo(() => {
    if (!servicePrediction) return [];

    const date = servicePrediction.timestamp
      ? new Date(servicePrediction.timestamp)
      : new Date();

    const minPredicted = servicePrediction.predictedRange?.low;
    const maxPredicted = servicePrediction.predictedRange?.high;

    // Service confidence is percentage (0–100); normalise to 0–1 for the hook.
    const confidence =
      typeof servicePrediction.confidence === 'number'
        ? servicePrediction.confidence / 100
        : undefined;

    return [
      {
        date,
        predictedPrice: servicePrediction.bestPrice,
        minPredicted,
        maxPredicted,
        confidence,
      },
    ];
  }, [servicePrediction]);

  const { priceDifference, percentageDifference, trendDirection } = useMemo(() => {
    if (!servicePrediction) {
      return {
        priceDifference: 0,
        percentageDifference: 0,
        trendDirection: 'stable' as const,
      };
    }

    const history = servicePrediction.historicalTrend || [];

    const avgHistorical =
      history.length > 0
        ? history.reduce((sum, value) => sum + value, 0) / history.length
        : servicePrediction.bestPrice;

    const priceDifference = currentPrice - avgHistorical;
    const percentageDifference =
      avgHistorical === 0 ? 0 : (priceDifference / avgHistorical) * 100;

    let trendDirection: 'up' | 'down' | 'stable' = 'stable';

    if (history.length >= 2) {
      const first = history[0];
      const last = history[history.length - 1];

      if (last > first * 1.05) {
        trendDirection = 'up';
      } else if (last < first * 0.95) {
        trendDirection = 'down';
      }
    }

    return { priceDifference, percentageDifference, trendDirection };
  }, [servicePrediction, currentPrice]);

  const refetch = useCallback(() => {
    fetchPrediction();
  }, [fetchPrediction]);

  return {
    predictions,
    loading,
    error,
    refetch,
    currentPrice,
    priceDifference,
    percentageDifference,
    trendDirection,
  };
};

// Helper to format a forecast point for display
export const formatPrediction = (
  prediction: PriceForecastPoint,
  currency: string = 'USD'
) => {
  return {
    date: prediction.date,
    predictedPrice: formatCurrency(prediction.predictedPrice, currency),
    minPredicted:
      prediction.minPredicted != null
        ? formatCurrency(prediction.minPredicted, currency)
        : 'N/A',
    maxPredicted:
      prediction.maxPredicted != null
        ? formatCurrency(prediction.maxPredicted, currency)
        : 'N/A',
    confidence:
      prediction.confidence != null
        ? `${Math.round(prediction.confidence * 100)}%`
        : 'N/A',
  };
};
