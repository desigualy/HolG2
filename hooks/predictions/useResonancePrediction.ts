// hooks/predictions/useResonancePrediction.ts
'use client';

import { useCallback } from 'react';

// Local type definitions decoupled from '@/types/predictions'
export type Horizon = string;

export interface PriceForecastPoint {
  date: string;
  price: number;
}

export interface Prediction {
  destination: string;
  horizon: Horizon;
  resonanceScore: number;
  priceForecast: PriceForecastPoint[];
  demandForecast: number;
  bestTime: string;
  currency: string;
  confidence: number;
  notes: string;
  generatedAt: string;
}

interface FetchOptions {
  horizon: Horizon;
  resonance: number;
  tone: string;
  focus?: string | null;
}

export const useResonancePrediction = () => {
  const fetchPredictions = useCallback(
    async (options: FetchOptions): Promise<Prediction[]> => {
      try {
        // Simulate API call to Oracle-powered prediction service
        await new Promise(resolve => setTimeout(resolve, 800));

        // Mock data - in production this would come from Oracle agent
        const mockPredictions: Prediction[] = [
          {
            destination: 'Kyoto, Japan',
            horizon: options.horizon,
            resonanceScore: 0.85,
            priceForecast: [
              { date: '2023-11-01', price: 1899 },
              { date: '2023-12-01', price: 2199 },
              { date: '2024-01-01', price: 1999 },
              { date: '2024-02-01', price: 1799 },
            ],
            demandForecast: 0.78,
            bestTime: '2024-02-15',
            currency: 'USD',
            confidence: 0.92,
            notes:
              'Cherry blossom season will drive prices higher in March-April. Late winter offers quieter sanctuaries with better value.',
            generatedAt: '2023-10-15T08:30:00Z',
          },
          {
            destination: 'Reykjavik, Iceland',
            horizon: options.horizon,
            resonanceScore: 0.72,
            priceForecast: [
              { date: '2023-11-01', price: 1499 },
              { date: '2023-12-01', price: 1699 },
              { date: '2024-01-01', price: 1599 },
              { date: '2024-02-01', price: 1399 },
            ],
            demandForecast: 0.65,
            bestTime: '2024-01-10',
            currency: 'USD',
            confidence: 0.87,
            notes:
              'Northern lights visibility peaks in winter. Summer offers midnight sun experiences but at higher prices.',
            generatedAt: '2023-10-15T09:15:00Z',
          },
          {
            destination: 'Santorini, Greece',
            horizon: options.horizon,
            resonanceScore: 0.68,
            priceForecast: [
              { date: '2023-11-01', price: 1299 },
              { date: '2024-02-01', price: 1199 },
              { date: '2024-04-01', price: 1499 },
              { date: '2024-06-01', price: 2199 },
            ],
            demandForecast: 0.82,
            bestTime: '2024-04-20',
            currency: 'USD',
            confidence: 0.85,
            notes:
              'Shoulder season (April-May) offers perfect balance of weather, prices, and crowd levels. Summer sees peak demand and prices.',
            generatedAt: '2023-10-15T10:05:00Z',
          },
        ];

        // Filter by focus destination if specified
        if (options.focus) {
          const focusLower = options.focus.toLowerCase();
          return mockPredictions.filter(p =>
            p.destination.toLowerCase().includes(focusLower)
          );
        }

        // Filter by resonance score
        return mockPredictions.filter(
          p =>
            p.resonanceScore >= options.resonance - 0.2 &&
            p.resonanceScore <= options.resonance + 0.2
        );
      } catch (error) {
        console.error('Prediction fetch error:', error);
        throw new Error('Failed to receive Oracle signals');
      }
    },
    []
  );

  return { fetchPredictions };
};
