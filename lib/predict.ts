// lib/predict.ts
import resonanceCache from './resonance/resonanceCache';
import { EmotionalState } from '../types/emotional';
import { getSoulprint } from '../utils/soulprintId';
import { neurodiverseTime } from '../utils/neurodiverseTime';
import * as cacheModule from '../utils/cache';
import QuantumInterface from './quantum/qpuManager';
import * as loadForecast from './forecast/loadForecast';

// Normalise cache module (handles default export, named export, or plain object)
const cache: any =
  (cacheModule as any).cache ??
  (cacheModule as any).default ??
  cacheModule;

// Normalise demand forecast module
type DemandForecasterLike = any;

// =====================
// LIGHTWEIGHT LOGGING HELPER
// =====================

/**
 * Local cognitive-load logger.
 * In a fuller build this should delegate to the real metrics pipeline.
 */
function logCognitiveLoad(event: string, weight: number) {
  try {
    // eslint-disable-next-line no-console
    console.debug('[cognitive-load]', event, { weight, at: Date.now() });
  } catch {
    // Swallow logging errors
  }
}

// =====================
// TYPES & INTERFACES
// =====================

export type PredictionResonanceLevel =
  | 'current'
  | 'low'
  | 'medium'
  | 'high'
  | (string & {});

export type PredictionRequest = {
  type:
    | 'price'
    | 'demand'
    | 'resonance'
    | 'cognitive_load'
    | 'itinerary_success';
  target: string; // e.g., "flight:NYC-LON", "hotel:Paris", "activity:123"
  horizon: 'short' | 'medium' | 'long'; // Time horizon for prediction
  resonanceLevel?: PredictionResonanceLevel;
  emotionalContext?: EmotionalState;
  quantumBoost?: boolean;
  confidenceThreshold?: number;
};

export type PredictionResult<T = any> = {
  value: T;
  confidence: number; // 0-1
  resonance: number; // 0-1
  emotionalWeight: number;
  quantumEnhanced: boolean;
  timestamp: number;
  expiresAt: number;
  explanation: string;
  cognitiveLoadImpact: number; // 0-1 (lower is better)
};

export type HistoricalDataPoint = {
  timestamp: number;
  value: number;
  resonance?: number;
  emotionalContext?: EmotionalState;
};

export type PredictionModelConfig = {
  maxHistoryDays: number;
  minDataPoints: number;
  quantumThreshold: number;
  resonanceWeight: number;
  emotionalBiasFactor: number;
  cacheTTL: number;
};

export enum PredictionError {
  INSUFFICIENT_DATA = 'INSUFFICIENT_DATA',
  QUANTUM_UNAVAILABLE = 'QUANTUM_UNAVAILABLE',
  RESONANCE_MISMATCH = 'RESONANCE_MISMATCH',
  MODEL_FAILURE = 'MODEL_FAILURE',
  COGNITIVE_OVERLOAD = 'COGNITIVE_OVERLOAD',
}

// =====================
// CONSTANTS
// =====================

const DEFAULT_CONFIG: PredictionModelConfig = {
  maxHistoryDays: 90,
  minDataPoints: 5,
  quantumThreshold: 0.7,
  resonanceWeight: 0.6,
  emotionalBiasFactor: 0.3,
  cacheTTL: 15 * 60 * 1000, // 15 minutes
};

const HORIZON_MAP: Record<string, number> = {
  short: 1, // 1 day
  medium: 7, // 1 week
  long: 30, // 1 month
};

const COGNITIVE_LOAD_THRESHOLD = 0.85;

// =====================
// PREDICTION SERVICE
// =====================

class PredictionService {
  private quantumInterface: QuantumInterface;
  private config: PredictionModelConfig;
  private demandForecaster: DemandForecasterLike;

  constructor(config: Partial<PredictionModelConfig> = {}) {
    this.config = { ...DEFAULT_CONFIG, ...config };
    this.quantumInterface = new QuantumInterface();
    this.demandForecaster =
      (loadForecast as any).DemandForecast ??
      (loadForecast as any).default ??
      loadForecast;
  }

  // =====================
  // PUBLIC API
  // =====================

  /**
   * Make a prediction based on request parameters
   */
  public async predict<T>(
    request: PredictionRequest
  ): Promise<PredictionResult<T>> {
    // Check cognitive load before expensive operations
    if (this.isCognitiveOverloaded()) {
      throw new Error(PredictionError.COGNITIVE_OVERLOAD);
    }

    // Check cache first
    const cacheKey = this.getCacheKey(request);
    const cached = cache.get(cacheKey) as PredictionResult<T> | undefined;
    if (cached && Date.now() < cached.expiresAt) {
      return cached;
    }

    try {
      // Fetch historical data with emotional context
      const historicalData = await this.getHistoricalData(request);

      if (historicalData.length < this.config.minDataPoints) {
        throw new Error(PredictionError.INSUFFICIENT_DATA);
      }

      // Get resonance context
      const resonance = await this.getResonanceContext(request);

      // Perform prediction
      let result: PredictionResult<T>;
      if (request.quantumBoost && this.quantumInterface.isAvailable()) {
        result = await this.quantumPredict(request, historicalData, resonance);
      } else {
        result = await this.classicalPredict(request, historicalData, resonance);
      }

      // Add cognitive load impact assessment
      result.cognitiveLoadImpact = this.calculateCognitiveLoadImpact(result);

      // Cache result
      cache.set(cacheKey, result, this.config.cacheTTL);

      return result;
    } catch (error) {
      return this.handlePredictionError(request, error as Error);
    }
  }

  /**
   * Record actual outcome to improve future predictions
   */
  public async recordOutcome(
    request: PredictionRequest,
    actualValue: any,
    resonance: number,
    emotionalContext?: EmotionalState
  ): Promise<void> {
    const soulprintId = await getSoulprint();
    if (!soulprintId) return;

    try {
      await (resonanceCache as any).recordPredictionOutcome({
        soulprintId,
        predictionType: request.type,
        target: request.target,
        predictedValue: null, // We don't have the prediction here
        actualValue,
        resonance,
        emotionalContext,
        timestamp: Date.now(),
      } as any);
    } catch (error) {
      logCognitiveLoad('prediction_outcome_failed', 1);
    }
  }

  // =====================
  // PREDICTION METHODS
  // =====================

  private async quantumPredict<T>(
    request: PredictionRequest,
    historicalData: HistoricalDataPoint[],
    resonance: number
  ): Promise<PredictionResult<T>> {
    try {
      // Prepare quantum payload
      const payload = {
        type: request.type,
        data: historicalData,
        resonance,
        emotionalContext: request.emotionalContext,
        horizon: HORIZON_MAP[request.horizon],
      };

      // Execute quantum prediction via QPU manager
      const quantumResult = await (this.quantumInterface as any).predict(
        payload
      );

      return {
        value: quantumResult.value as T,
        confidence: Math.min(0.99, quantumResult.confidence),
        resonance,
        emotionalWeight: this.calculateEmotionalWeight(request),
        quantumEnhanced: true,
        timestamp: Date.now(),
        expiresAt: Date.now() + this.config.cacheTTL,
        explanation:
          quantumResult.explanation || 'Quantum-enhanced prediction',
        cognitiveLoadImpact: 0, // Filled later
      };
    } catch (error) {
      logCognitiveLoad('quantum_prediction_fallback', 2);
      return this.classicalPredict(request, historicalData, resonance);
    }
  }

  private async classicalPredict<T>(
    request: PredictionRequest,
    historicalData: HistoricalDataPoint[],
    resonance: number
  ): Promise<PredictionResult<T>> {
    try {
      let value: any;
      let confidence = 0.7; // Base confidence
      let explanation = 'Classical statistical prediction';

      // Apply emotional bias
      const emotionalBias = this.calculateEmotionalBias(
        request.emotionalContext
      );
      const emotionalWeight = this.calculateEmotionalWeight(request);

      switch (request.type) {
        case 'price': {
          const series = historicalData.map((d) => d.value);
          const last = series[series.length - 1];
          const avg =
            series.reduce((s, v) => s + v, 0) / Math.max(series.length, 1);
          const variance =
            series.reduce((s, v) => s + Math.pow(v - avg, 2), 0) /
            Math.max(series.length, 1);
          const volatility = Math.sqrt(variance);

          value = last ?? avg;
          // Higher volatility → lower confidence
          confidence = Math.max(
            0.5,
            Math.min(0.95, 0.9 - Math.min(volatility / 1000, 0.4))
          );
          confidence += emotionalBias * 0.05;
          explanation = `Price forecast based on ${historicalData.length} data points`;
          break;
        }

        case 'demand': {
          const demandResult = (this.demandForecaster as any).predict(
            historicalData,
            HORIZON_MAP[request.horizon],
            emotionalBias
          );
          value = demandResult.value;
          confidence = demandResult.confidence;
          explanation = `Demand forecast using seasonal patterns`;
          break;
        }

        case 'resonance': {
          const resonanceData = historicalData.filter(
            (d) => typeof d.resonance === 'number'
          );
          const avgRes =
            resonanceData.reduce((s, d) => s + (d.resonance ?? 0), 0) /
            Math.max(resonanceData.length, 1);
          value = avgRes;
          confidence = 0.6 + emotionalBias * 0.05;
          explanation = `Resonance prediction based on historical patterns`;
          break;
        }

        case 'cognitive_load': {
          value = this.predictCognitiveLoad(request.target, emotionalWeight);
          confidence = 0.65 + emotionalBias * 0.05;
          explanation = `Cognitive load estimation based on emotional context`;
          break;
        }

        case 'itinerary_success': {
          value = this.predictItinerarySuccess(resonance, emotionalWeight);
          confidence = 0.75 + emotionalBias * 0.05;
          explanation = `Success probability based on resonance and emotional fit`;
          break;
        }

        default:
          throw new Error(PredictionError.MODEL_FAILURE);
      }

      // Adjust confidence based on resonance
      confidence = Math.min(0.95, confidence + resonance * 0.2);

      return {
        value: value as T,
        confidence,
        resonance,
        emotionalWeight,
        quantumEnhanced: false,
        timestamp: Date.now(),
        expiresAt: Date.now() + this.config.cacheTTL,
        explanation,
        cognitiveLoadImpact: 0, // Filled later
      };
    } catch (error) {
      throw new Error(PredictionError.MODEL_FAILURE);
    }
  }

  // =====================
  // SUPPORT METHODS
  // =====================

  private async getHistoricalData(
    request: PredictionRequest
  ): Promise<HistoricalDataPoint[]> {
    try {
      const soulprintId = await getSoulprint();
      const data: HistoricalDataPoint[] = await (resonanceCache as any)
        .getHistoricalData(
          soulprintId,
          request.type,
          request.target,
          this.config.maxHistoryDays
        );

      // If we have enough data, return it
      if (data.length >= this.config.minDataPoints) {
        return data;
      }

      // Fallback to global data
      const globalData: HistoricalDataPoint[] = await (resonanceCache as any)
        .getGlobalHistoricalData(
          request.type,
          request.target,
          this.config.maxHistoryDays
        );

      return [...data, ...globalData].slice(0, 100); // Limit to 100 points
    } catch (error) {
      logCognitiveLoad('historical_data_fallback', 1);
      return [];
    }
  }

  private async getResonanceContext(
    request: PredictionRequest
  ): Promise<number> {
    if (request.resonanceLevel) {
      try {
        const soulprintId = await getSoulprint();
        const resonance = await (resonanceCache as any).get(
          soulprintId,
          request.resonanceLevel as any
        );
        return resonance.value;
      } catch {
        return 0.5;
      }
    }

    // Calculate context-based resonance
    return (resonanceCache as any).getContextualResonance(
      `prediction:${request.type}:${request.target}`
    );
  }

  private calculateCognitiveLoadImpact(
    result: PredictionResult
  ): number {
    // Higher complexity and lower confidence increase cognitive load
    let complexity = 0.3; // Base complexity

    if (result.quantumEnhanced) complexity += 0.2;
    if (result.confidence < 0.6) complexity += 0.3;
    if (result.resonance < 0.4) complexity += 0.2;

    // Scale to 0-1 range
    return Math.min(1, Math.max(0, complexity));
  }

  private predictCognitiveLoad(
    target: string,
    emotionalWeight: number
  ): number {
    // Simplified model - in reality this would analyze itinerary complexity
    const complexityFactors: Record<string, number> = {
      museum: 0.3,
      tour: 0.5,
      adventure: 0.8,
      airport: 0.9,
    };

    let complexity = 0.5;
    const lower = target.toLowerCase();
    for (const [key, value] of Object.entries(complexityFactors)) {
      if (lower.includes(key)) {
        complexity = value;
        break;
      }
    }

    // Emotional weight reduces perceived cognitive load
    return Math.max(0.1, complexity - emotionalWeight * 0.4);
  }

  private predictItinerarySuccess(
    resonance: number,
    emotionalWeight: number
  ): number {
    // Base success probability
    let success = 0.7;

    // Resonance boosts success probability
    success += resonance * 0.2;

    // Emotional fit provides additional boost
    success += emotionalWeight * 0.15;

    return Math.min(0.95, success);
  }

  private calculateEmotionalBias(
    emotionalContext?: EmotionalState
  ): number {
    if (!emotionalContext) return 0;

    // Higher calm and focus reduce volatility
    const volatility =
      (1 - (emotionalContext.calm ?? 0.5)) * 0.6 +
      (1 - (emotionalContext.focus ?? 0.5)) * 0.4;

    return volatility - 0.5; // Center on zero
  }

  private calculateEmotionalWeight(
    request: PredictionRequest
  ): number {
    if (!request.emotionalContext) return 0.5;

    const {
      calm = 0.5,
      happy = 0.5,
      energetic = 0.5,
      focus = 0.5,
    } = request.emotionalContext as any;

    // Weighted average with emphasis on calm and focus
    return calm * 0.4 + focus * 0.3 + happy * 0.2 + energetic * 0.1;
  }

  private handlePredictionError<T>(
    request: PredictionRequest,
    error: Error
  ): PredictionResult<T> {
    const errorMsg = error.message || PredictionError.MODEL_FAILURE;
    const explanation = getFriendlyPredictionError(errorMsg);

    // Default fallback values based on prediction type
    let fallbackValue: any = 0;
    switch (request.type) {
      case 'price':
        fallbackValue = 100;
        break;
      case 'demand':
        fallbackValue = 0.5;
        break;
      case 'resonance':
        fallbackValue = 0.6;
        break;
      case 'cognitive_load':
        fallbackValue = 0.4;
        break;
      case 'itinerary_success':
        fallbackValue = 0.7;
        break;
    }

    return {
      value: fallbackValue as T,
      confidence: 0.4,
      resonance: 0.5,
      emotionalWeight: 0.5,
      quantumEnhanced: false,
      timestamp: Date.now(),
      expiresAt: Date.now() + 5 * 60 * 1000, // Short cache for fallbacks
      explanation,
      cognitiveLoadImpact: 0.3,
    };
  }

  private getCacheKey(request: PredictionRequest): string {
    // neurodiverseTime included as a soft salt hook for future temporal tuning
    const timeBucket = Math.floor(neurodiverseTime() / 60000); // minute bucket
    return `prediction:${request.type}:${request.target}:${request.horizon}:${
      request.resonanceLevel || 'default'
    }:${timeBucket}`;
  }

  private isCognitiveOverloaded(): boolean {
    // In a real implementation, this would check actual cognitive load metrics
    return Math.random() > COGNITIVE_LOAD_THRESHOLD;
  }
}

// =====================
// ERROR HANDLING UTILITIES
// =====================

export function getFriendlyPredictionError(
  error: PredictionError | string
): string {
  const errorMsg = String(error);

  switch (errorMsg) {
    case PredictionError.INSUFFICIENT_DATA:
      return 'We need more travel patterns to make this prediction. Try again later.';
    case PredictionError.QUANTUM_UNAVAILABLE:
      return 'Quantum forecasting is currently entangled elsewhere. Using classical methods.';
    case PredictionError.RESONANCE_MISMATCH:
      return 'Emotional resonance is too unstable for prediction right now.';
    case PredictionError.MODEL_FAILURE:
      return 'Our prediction engines are realigning. Try a simpler request.';
    case PredictionError.COGNITIVE_OVERLOAD:
      return "We're protecting your cognitive load by not predicting this right now.";
    default:
      return 'Prediction services are experiencing turbulence. Our oracles are meditating.';
  }
}

// =====================
// PRICE PREDICTION TYPES
// =====================

export type PricePrediction = {
  bestPrice: number;
  confidence: number; // percentage, e.g., 70
  predictedRange: { low: number; high: number };
  confidenceBand: [number, number];
  historicalTrend: number[];
  timestamp: number;
};

export type PricePredictionParams = {
  emotionalContext?: EmotionalState;
  cognitiveLoad?: number;
  // plus any other params the /api/predict endpoint expects
  [key: string]: any;
};

// =====================
// DEFAULT EXPORT (SERVICE SINGLETON)
// =====================

export default new PredictionService();

/**
 * Apply Oracle-style resonance adjustment to a raw price prediction.
 */
export function applyOracleResonance(
  data: PricePrediction,
  emotionalContext?: EmotionalState,
  cognitiveLoad?: number
): PricePrediction {
  const context = emotionalContext ?? ({} as EmotionalState);

  const calm = (context.calm ?? 0.5) as number;
  const focus = (context.focus ?? 0.5) as number;
  const happy = (context as any).happy ?? 0.5;
  const energetic = (context as any).energetic ?? 0.5;

  const emotionalWeight =
    calm * 0.4 + focus * 0.3 + happy * 0.2 + energetic * 0.1;

  const load = cognitiveLoad ?? 0.5;

  // Map weight/load into a confidence tweak in [-10, +10]
  const boost = (emotionalWeight - 0.5) * 20;
  const penalty = (load - 0.5) * 20;

  const newConfidence = Math.max(
    0,
    Math.min(100, data.confidence + boost - penalty)
  );

  // We keep prices stable here; only confidence is tuned.
  return {
    ...data,
    confidence: newConfidence,
  };
}

/**
 * Fetches price prediction with emotional and cognitive context
 */
export async function fetchPricePrediction(
  params: PricePredictionParams,
  options?: { signal?: AbortSignal }
): Promise<PricePrediction> {
  const { emotionalContext, cognitiveLoad, ...predictionParams } = params;
  const signal = options?.signal ?? new AbortController().signal;

  try {
    // In production, this would call the Oracle-mod WhisperStack
    const response = await fetch('/api/predict', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(predictionParams),
      signal,
    });

    if (!response.ok) throw new Error(`API error ${response.status}`);

    const data: PricePrediction = await response.json();

    // Apply Oracle resonance adjustments
    return applyOracleResonance(data, emotionalContext, cognitiveLoad);
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('Prediction failed:', error);
    throw new Error('Failed to fetch price prediction');
  }
}

/**
 * Fallback to ScribeNet if primary prediction fails
 */
export async function fallbackToScribeNet(
  _params: PricePredictionParams,
  _options?: { signal?: AbortSignal }
): Promise<PricePrediction> {
  // Simplified static fallback – real implementation would hit a backup endpoint
  return {
    bestPrice: 450,
    confidence: 70,
    predictedRange: { low: 400, high: 520 },
    confidenceBand: [420, 480],
    historicalTrend: [430, 440, 410],
    timestamp: Date.now(),
  };
}
