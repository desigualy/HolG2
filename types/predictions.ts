// types/predictions.ts
//
// Prediction / ML domain types:
//
// - Price predictions (extended from emotional.ts)
// - Demand and disruption forecasts
// - Composite prediction bundles for deals/itineraries.

import type { PricePrediction } from './emotional';

export type PredictionSource =
  | 'historical_prices'
  | 'ml_model'
  | 'rules_engine'
  | 'external_api'
  | (string & {});

export type PredictionHorizon =
  | 'short_term'
  | 'medium_term'
  | 'long_term';

export interface DemandPrediction {
  id: string;
  destination: string;
  horizon: PredictionHorizon;
  /**
   * 0–1 relative demand index (1 = very high demand).
   */
  demandIndex: number;
  /**
   * 0–1 confidence in the demand estimate.
   */
  confidence: number;
  source: PredictionSource;
  generatedAt: number; // epoch ms
}

/**
 * Disruption prediction for travel (strikes, weather, etc.).
 */
export interface DisruptionPrediction {
  id: string;
  routeKey: string; // e.g. "LON-BCN-flight"
  horizon: PredictionHorizon;
  /**
   * 0–1 probability of disruption.
   */
  probability: number;
  /**
   * Severity index 0–1 (1 = severe).
   */
  severity: number;
  source: PredictionSource;
  generatedAt: number; // epoch ms
  /**
   * Optional machine-readable tags, e.g. ["strike", "weather"].
   */
  tags?: string[];
}

/**
 * Bundle of predictions relevant to a particular holiday deal
 * or journey suggestion.
 */
export interface PredictionBundle {
  id: string;
  targetType: 'deal' | 'package' | 'journey' | 'route';
  targetId: string;
  price?: PricePrediction;
  demand?: DemandPrediction;
  disruption?: DisruptionPrediction;
  generatedAt: number; // epoch ms
}

/**
 * Minimal prediction query used by prediction services.
 */
export interface PredictionQuery {
  targetType: 'deal' | 'package' | 'journey' | 'route';
  targetId: string;
  /**
   * Optional context for demand/disruption models.
   */
  context?: {
    origin?: string;
    destination?: string;
    travelDate?: string; // ISO date
    nights?: number;
    travellers?: number;
  };
}
