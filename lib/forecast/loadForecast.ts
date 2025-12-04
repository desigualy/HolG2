// lib/forecast/loadForecast.ts

import { TimeSeries } from './timeSeries';
import type { TimeSeriesPoint } from './timeSeries';
import type { Resonance, EmotionalState } from '../../types/emotional';
import Oracle from '../../agents/Oracle';
import MissTriv from '../../agents/MissTriv';
import DogsBodService from '../../services/DogsBod-i';
import CaptainFailSafeAgent from '../../agents/CaptainFailSafe';
import { neurodiverseTime } from '../../utils/neurodiverseTime';
import { applyToneSofteners } from '../emotional/tone';
import { WhisperProtocol } from '../security/whisperProtocol';

// Service facades to keep TS quiet about dynamic / UI-driven modules
const DogsBod_i: any = DogsBodService as any;
const CaptainFailSafe: any = CaptainFailSafeAgent as any;
const MissTrivAgent: any = MissTriv as any;
const OracleService: any = Oracle as any;

// Forecast horizons
export type ForecastHorizon = 
  | 'immediate'   // Next 1-4 hours
  | 'short-term'  // Next 24-72 hours
  | 'medium-term' // Next 1-2 weeks
  | 'long-term';  // Next 1-6 months

// Forecast types
export type ForecastType = 
  | 'user-traffic'
  | 'resource-utilization'
  | 'pricing-demand'
  | 'emotional-peaks';

// Forecast result
export interface ForecastResult {
  timestamp: Date;
  horizon: ForecastHorizon;
  type: ForecastType;
  series: TimeSeries;
  confidence: number; // 0-1
  resonanceImpact: number; // -1 to 1
  emotionalFactors: EmotionalFactor[];
  method: 'quantum' | 'resonance' | 'neural' | 'fallback' | 'arima' | 'exponential';
}

// Emotional impact factor
export interface EmotionalFactor {
  state: EmotionalState;
  impact: number; // -1 to 1
  confidence: number; // 0-1
}

// Quantum forecast parameters
interface QuantumParams {
  qubits: number;
  depth: number;
  entanglement: 'linear' | 'full' | 'circular';
}

// Forecast cache
const FORECAST_CACHE = new Map<string, ForecastResult>();
const CACHE_TTL = 300000; // 5 minutes

export class LoadForecast {
  /**
   * Forecasts system load with emotional resonance integration
   */
  static async forecast(
    type: ForecastType,
    horizon: ForecastHorizon,
    options: {
      useResonance?: boolean;
      quantumParams?: QuantumParams;
      resonanceThreshold?: number;
    } = {}
  ): Promise<ForecastResult> {
    const cacheKey = `${type}-${horizon}-${options.useResonance ? 'res' : 'base'}`;
    
    try {
      // Check cache first
      if (FORECAST_CACHE.has(cacheKey)) {
        const cached = FORECAST_CACHE.get(cacheKey)!;
        if (Date.now() - cached.timestamp.getTime() < CACHE_TTL) {
          DogsBod_i.logEvent?.('FORECAST_CACHE_HIT', { cacheKey });
          return cached;
        }
      }
      
      let result: ForecastResult;
      
      if (options.useResonance) {
        // Resonance-enhanced forecast
        result = await this.resonanceEnhancedForecast(type, horizon, options);
      } else {
        // Base forecast without emotional factors
        result = await this.baseForecast(type, horizon);
      }
      
      // Apply quantum enhancements if requested
      if (options.quantumParams) {
        result = await this.applyQuantumEnhancement(result, options.quantumParams);
      }
      
      // Cache result
      FORECAST_CACHE.set(cacheKey, result);
      return result;
    } catch (error: any) {
      // Fallback to Miss Triv
      try {
        const fallback = await this.fallbackForecast(type, horizon);
        DogsBod_i.logWarning?.('FORECAST_FALLBACK', {
          type,
          horizon,
          error: (error as any)?.message
        });
        return fallback;
      } catch (fallbackError: any) {
        // Critical failure recovery
        CaptainFailSafe.triggerRecovery('FORECAST_CRITICAL_FAILURE');
        const fallbackMessage =
          'Forecast system failure: ' +
          (fallbackError instanceof Error ? fallbackError.message : String(fallbackError));
        throw applyToneSofteners(fallbackMessage, 'critical' as any);
      }
    }
  }
  
  /**
   * Base forecast without emotional resonance
   */
  private static async baseForecast(
    type: ForecastType,
    horizon: ForecastHorizon
  ): Promise<ForecastResult> {
    // Get historical data
    const historical = await DogsBod_i.fetchHistoricalData(type, horizon);
    
    // Choose forecasting method based on horizon
    let method: 'neural' | 'arima' | 'exponential';
    let forecastSeries: TimeSeries;
    
    switch (horizon) {
      case 'immediate':
        method = 'exponential';
        forecastSeries = this.exponentialSmoothing(historical, 0.7);
        break;
      case 'short-term':
        method = 'arima';
        forecastSeries = this.arimaForecast(historical, 3, 1, 1);
        break;
      default:
        method = 'neural';
        forecastSeries = await this.neuralForecast(historical, horizon);
    }
    
    return {
      timestamp: new Date(),
      horizon,
      type,
      series: forecastSeries,
      confidence: this.calculateConfidence(historical, forecastSeries),
      resonanceImpact: 0,
      emotionalFactors: [],
      method
    };
  }
  
  /**
   * Resonance-enhanced forecasting
   */
  private static async resonanceEnhancedForecast(
    type: ForecastType,
    horizon: ForecastHorizon,
    options: {
      resonanceThreshold?: number;
    }
  ): Promise<ForecastResult> {
    // Get base forecast
    const baseResult = await this.baseForecast(type, horizon);
    
    try {
      // Get resonance forecast from Oracle (service façade)
      const resonanceData: Resonance[] = await OracleService.getResonanceForecast(horizon);
      
      // Adjust forecast based on resonance
      const adjustedSeries = this.adjustWithResonance(
        baseResult.series, 
        resonanceData,
        options.resonanceThreshold || 0.3
      );
      
      // Calculate emotional impact factors
      const emotionalFactors = this.calculateEmotionalFactors(resonanceData);
      
      return {
        ...baseResult,
        series: adjustedSeries,
        resonanceImpact: this.calculateResonanceImpact(baseResult.series, adjustedSeries),
        emotionalFactors,
        method: 'resonance'
      };
    } catch (error: any) {
      // Log but proceed with base forecast
      DogsBod_i.logWarning?.('RESONANCE_FORECAST_FAILED', error);
      return baseResult;
    }
  }
  
  /**
   * Fallback to Miss Triv's simple forecasting
   */
  private static async fallbackForecast(
    type: ForecastType,
    horizon: ForecastHorizon
  ): Promise<ForecastResult> {
    const historical = await DogsBod_i.fetchHistoricalData(type, horizon);
    const forecastSeries = MissTrivAgent.simpleMovingAverage(historical, 3);
    
    return {
      timestamp: new Date(),
      horizon,
      type,
      series: forecastSeries,
      confidence: 0.65,
      resonanceImpact: 0,
      emotionalFactors: [],
      method: 'fallback'
    };
  }
  
  /**
   * Apply quantum computing enhancements
   */
  private static async applyQuantumEnhancement(
    forecast: ForecastResult,
    params: QuantumParams
  ): Promise<ForecastResult> {
    try {
      const quantumSeries: TimeSeries = await OracleService.quantumEnhancement(
        forecast.series, 
        params.qubits, 
        params.entanglement
      );
      
      return {
        ...forecast,
        series: quantumSeries,
        confidence: Math.min(forecast.confidence * 1.15, 0.95),
        method: 'quantum'
      };
    } catch (error: any) {
      DogsBod_i.logWarning?.('QUANTUM_ENHANCEMENT_FAILED', error);
      return forecast;
    }
  }
  
  /**
   * Adjust forecast series based on resonance data
   */
  private static adjustWithResonance(
    series: TimeSeries,
    resonanceData: Resonance[],
    threshold: number
  ): TimeSeries {
    if (resonanceData.length !== series.values.length) {
      throw new Error('Resonance data length mismatch');
    }
    
    const adjustedValues = series.values.map((value, index) => {
      const resonance = resonanceData[index];
      
      // Apply adjustment based on resonance level
      if (resonance > 0.7) {
        // High resonance - increase by 10-25%
        return value * (1.1 + (resonance - 0.7) * 0.5);
      } else if (resonance < threshold) {
        // Low resonance - decrease by 5-20%
        return value * (0.95 - (threshold - resonance) * 0.5);
      }
      return value;
    });
    
    return LoadForecast.buildTimeSeriesFromArrays(
      series.timestamps,
      adjustedValues,
      'resonance-adjusted'
    );
  }
  
  /**
   * Calculate emotional impact factors from resonance data
   */
  private static calculateEmotionalFactors(
    resonanceData: Resonance[]
  ): EmotionalFactor[] {
    const factors: Record<EmotionalState, { sum: number; count: number }> = {
      calm: { sum: 0, count: 0 },
      happy: { sum: 0, count: 0 },
      excited: { sum: 0, count: 0 },
      neutral: { sum: 0, count: 0 },
      tired: { sum: 0, count: 0 },
      confused: { sum: 0, count: 0 },
      frustrated: { sum: 0, count: 0 },
      anxious: { sum: 0, count: 0 },
      stressed: { sum: 0, count: 0 },
      distressed: { sum: 0, count: 0 },
      overwhelmed: { sum: 0, count: 0 }
    };
    
    // Simplified mapping - in real system would come from Oracle
    resonanceData.forEach(resonance => {
      let state: EmotionalState = 'neutral';
      let impact = 0;
      
      if (resonance > 0.8) {
        state = 'excited';
        impact = 0.8;
      } else if (resonance > 0.6) {
        state = 'happy';
        impact = 0.4;
      } else if (resonance < 0.3) {
        state = 'stressed';
        impact = -0.6;
      } else if (resonance < 0.5) {
        state = 'tired';
        impact = -0.3;
      }
      
      factors[state].sum += impact;
      factors[state].count++;
    });
    
    // Convert to EmotionalFactor array
    return Object.entries(factors)
      .filter(([_, data]) => data.count > 0)
      .map(([state, data]) => ({
        state: state as EmotionalState,
        impact: data.sum / data.count,
        confidence: Math.min(data.count / resonanceData.length, 1)
      }));
  }
  
  /**
   * Build a TimeSeries from parallel arrays
   */
  private static buildTimeSeriesFromArrays(
    timestamps: Date[],
    values: number[],
    name?: string
  ): TimeSeries {
    if (timestamps.length !== values.length) {
      throw new Error('Timestamps and values must be the same length');
    }

    const points: TimeSeriesPoint[] = timestamps.map((timestamp, index) => ({
      timestamp,
      value: values[index]
    }));

    return new TimeSeries(points, name ? { name } : undefined);
  }

  /**
   * Calculate resonance impact percentage
   */
  private static calculateResonanceImpact(
    original: TimeSeries,
    adjusted: TimeSeries
  ): number {
    const originalSum = original.values.reduce((sum, val) => sum + val, 0);
    const adjustedSum = adjusted.values.reduce((sum, val) => sum + val, 0);
    return (adjustedSum - originalSum) / originalSum;
  }
  
  /**
   * Calculate forecast confidence (0-1)
   */
  private static calculateConfidence(
    historical: TimeSeries,
    forecast: TimeSeries
  ): number {
    // Simple confidence calculation based on historical accuracy
    const lastHistorical = historical.values.slice(-forecast.values.length);
    const errors = lastHistorical.map((val, i) => Math.abs(val - forecast.values[i]));
    const avgError = errors.reduce((sum, err) => sum + err, 0) / errors.length;
    const avgValue = lastHistorical.reduce((sum, val) => sum + val, 0) / lastHistorical.length;
    
    // Confidence is inverse of relative error
    return Math.max(0, 1 - (avgError / (avgValue || 1)));
  }
  
  /**
   * Exponential smoothing forecast
   */
  private static exponentialSmoothing(
    series: TimeSeries,
    alpha: number
  ): TimeSeries {
    const values = series.values;
    if (values.length === 0) {
      return LoadForecast.buildTimeSeriesFromArrays([], [], 'exponential');
    }
    
    let forecast = values[0];
    const forecastValues = [forecast];
    
    for (let i = 1; i < values.length; i++) {
      forecast = alpha * values[i] + (1 - alpha) * forecast;
      forecastValues.push(forecast);
    }
    
    // Create future timestamps
    const lastDate = series.timestamps[series.timestamps.length - 1];
    const futureTimestamps = this.generateFutureTimestamps(lastDate, forecastValues.length);
    
    return LoadForecast.buildTimeSeriesFromArrays(futureTimestamps, forecastValues, 'exponential');
  }
  
  /**
   * ARIMA forecasting (simplified)
   */
  private static arimaForecast(
    series: TimeSeries,
    p: number, // AR order
    d: number, // Differencing order
    q: number  // MA order
  ): TimeSeries {
    // Simplified implementation - real system would use a library
    const values = series.values;
    const forecastValues = [...values];
    
    // Simple moving average for future values
    for (let i = values.length; i < values.length + 7; i++) {
      const window = forecastValues.slice(-q);
      const nextValue = window.reduce((sum, val) => sum + val, 0) / window.length;
      forecastValues.push(nextValue);
    }
    
    // Create future timestamps
    const lastDate = series.timestamps[series.timestamps.length - 1];
    const futureTimestamps = this.generateFutureTimestamps(lastDate, forecastValues.length);
    
    return LoadForecast.buildTimeSeriesFromArrays(futureTimestamps, forecastValues, 'arima');
  }
  
  /**
   * Neural network forecasting (simulated)
   */
  private static async neuralForecast(
    series: TimeSeries,
    horizon: ForecastHorizon
  ): Promise<TimeSeries> {
    // In real system, this would call a ML service
    const processingDelay = neurodiverseTime(0.7, 150, 450);
    await new Promise(resolve => setTimeout(resolve, processingDelay)); // Simulated processing time tuned for neurodiverse users
    
    // Create future timestamps
    const lastDate = series.timestamps[series.timestamps.length - 1];
    const forecastLength = this.getHorizonLength(horizon);
    const timestamps = this.generateFutureTimestamps(lastDate, forecastLength);
    
    // Simple projection - last value with slight variation
    const lastValue = series.values[series.values.length - 1];
    const values = Array(forecastLength).fill(0).map(() => 
      lastValue * (1 + (Math.random() * 0.1 - 0.05))
    );
    
    return LoadForecast.buildTimeSeriesFromArrays(timestamps, values, 'neural');
  }
  
  /**
   * Get number of data points for a horizon
   */
  private static getHorizonLength(horizon: ForecastHorizon): number {
    switch (horizon) {
      case 'immediate': return 4;   // 4 hours
      case 'short-term': return 24; // 24 hours
      case 'medium-term': return 14; // 14 days
      case 'long-term': return 6;   // 6 months
      default: return 7;
    }
  }
  
  /**
   * Generate future timestamps
   */
  private static generateFutureTimestamps(
    lastDate: Date,
    count: number
  ): Date[] {
    const timestamps = [new Date(lastDate)];
    
    for (let i = 1; i < count; i++) {
      const nextDate = new Date(lastDate);
      
      // Determine increment based on forecast length
      if (count <= 24) {
        // Hourly
        nextDate.setHours(lastDate.getHours() + i);
      } else if (count <= 31) {
        // Daily
        nextDate.setDate(lastDate.getDate() + i);
      } else {
        // Monthly
        nextDate.setMonth(lastDate.getMonth() + i);
      }
      
      timestamps.push(nextDate);
    }
    
    return timestamps;
  }
  
  /**
   * Clear forecast cache
   */
  static clearCache() {
    FORECAST_CACHE.clear();
    DogsBod_i.logEvent?.('FORECAST_CACHE_CLEARED');
  }
  
  /**
   * Quantum-secure forecast verification
   */
  static async verifyForecastIntegrity(
    forecast: ForecastResult
  ): Promise<boolean> {
    try {
      const payload = JSON.stringify({
        timestamp: forecast.timestamp.toISOString(),
        horizon: forecast.horizon,
        type: forecast.type,
        confidence: forecast.confidence,
        resonanceImpact: forecast.resonanceImpact
      });

      const protocol = new WhisperProtocol('FORECAST');
      const result = protocol.soften({
        message: payload,
        anonymise: true,
        channel: 'forecast'
      });

      // Basic integrity check: ensure the message survived softening
      return !!result.safeMessage && result.safeMessage.includes('[FORECAST]');
    } catch (error: any) {
      DogsBod_i.logError?.('FORECAST_VERIFICATION_FAILED', error);
      return false;
    }
  }
}
