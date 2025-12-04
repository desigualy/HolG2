import type { Resonance, EmotionalState } from '../../types/emotional';
import Oracle from '../../agents/Oracle';
import MissTriv from '../../agents/MissTriv';
import DogsBodI from '../../services/DogsBod_i';
import CaptainFailSafeAgent from '../../agents/CaptainFailSafe';
import { applyToneSofteners } from '../emotional/tone';
import { neurodiverseTime } from '../../utils/neurodiverseTime';
import { getSoulprint } from '../../utils/soulprintId';

// Service facades to keep TS quiet about dynamic methods
const DogsBod_i: any = DogsBodI as any;
const CaptainFailSafe: any = CaptainFailSafeAgent as any;

// TimeSeries options
export interface TimeSeriesOptions {
  name?: string;
  description?: string;
  emotionalContext?: EmotionalContext;
  maxDataPoints?: number;
  compression?: 'none' | 'lossless' | 'lossy';
  timeZone?: 'UTC' | 'local';
}

// Emotional context for time series
export interface EmotionalContext {
  baseResonance?: Resonance;
  emotionalWeight?: number; // 0-1
  sensitivityProfile?: SensitivityProfile;
}

// Sensitivity profile for neurodiverse users
export interface SensitivityProfile {
  cognitiveLoadFactor?: number; // 0-2
  emotionalVolatilityFactor?: number; // 0-2
  sensorySensitivity?: 'low' | 'medium' | 'high';
}

// Data point with emotional metadata
export interface TimeSeriesPoint {
  timestamp: Date;
  value: number;
  resonance?: Resonance;
  emotionalState?: EmotionalState;
  confidence?: number; // 0-1
}

// Resampling frequencies
export type Frequency = 
  | 'millisecond'
  | 'second'
  | 'minute'
  | 'hour'
  | 'day'
  | 'week'
  | 'month'
  | 'quarter'
  | 'year';

// Aggregation methods
export type AggregationMethod = 
  | 'mean'
  | 'sum'
  | 'min'
  | 'max'
  | 'first'
  | 'last'
  | 'resonance-weighted'
  | 'emotional-state';

export class TimeSeries {
  private points: TimeSeriesPoint[] = [];
  private options: TimeSeriesOptions;
  private originalValues: number[] = [];
  private emotionalSignature: string | null = null;

  constructor(
    points: TimeSeriesPoint[] = [],
    options: TimeSeriesOptions = {}
  ) {
    this.options = {
      timeZone: 'UTC',
      compression: 'none',
      ...options
    };

    this.addPoints(points);
    this.normalize();
  }

  // Core CRUD operations
  addPoint(point: TimeSeriesPoint): this {
    // Validate point
    if (isNaN(point.value)) {
      throw new Error('TimeSeries point value must be a number');
    }

    // Add emotional metadata if missing
    const enrichedPoint = this.enrichPoint(point);
    this.points.push(enrichedPoint);
    this.originalValues.push(point.value);

    // Apply compression if needed
    if (this.options.compression !== 'none') {
      this.compress();
    }

    // Recalculate emotional signature
    this.calculateEmotionalSignature().catch(() => {
      // Silent failure; emotionalSignature is best-effort
    });

    return this;
  }

  addPoints(points: TimeSeriesPoint[]): this {
    points.forEach(point => this.addPoint(point));
    return this;
  }

  getPoint(index: number): TimeSeriesPoint | null {
    return this.points[index] || null;
  }

  updatePoint(index: number, newPoint: TimeSeriesPoint): this {
    if (index < 0 || index >= this.points.length) {
      throw new Error('Index out of bounds');
    }

    this.points[index] = this.enrichPoint(newPoint);
    this.originalValues[index] = newPoint.value;
    this.calculateEmotionalSignature().catch(() => {});
    return this;
  }

  removePoint(index: number): this {
    if (index < 0 || index >= this.points.length) {
      throw new Error('Index out of bounds');
    }

    this.points.splice(index, 1);
    this.originalValues.splice(index, 1);
    this.calculateEmotionalSignature().catch(() => {});
    return this;
  }

  // Data enrichment
  private enrichPoint(point: TimeSeriesPoint): TimeSeriesPoint {
    const enriched: TimeSeriesPoint = { ...point };

    // Add resonance if missing
    if (enriched.resonance === undefined) {
      enriched.resonance = this.options.emotionalContext?.baseResonance || 0.5;
    }

    // Add emotional state if missing
    if (enriched.emotionalState === undefined) {
      enriched.emotionalState = this.inferEmotionalState(enriched.value);
    }

    // Add confidence if missing
    if (enriched.confidence === undefined) {
      enriched.confidence = this.calculateConfidence(enriched);
    }

    return enriched;
  }

  private inferEmotionalState(value: number): EmotionalState {
    if (!this.options.emotionalContext) return 'neutral';

    // Calculate deviation from expected
    const baseValue = this.originalValues.length 
      ? this.originalValues[this.originalValues.length - 1] 
      : value;
    const deviation = Math.abs(value - baseValue) / (baseValue || 1);

    if (deviation > 0.3) return 'excited';
    if (deviation < 0.1) return 'calm';
    return 'neutral';
  }

  private calculateConfidence(point: TimeSeriesPoint): number {
    if (!this.options.emotionalContext) return 0.8;
    
    let confidence = 0.8;
    
    // Reduce confidence for high emotional volatility
    if (point.emotionalState === 'excited' || point.emotionalState === 'distressed') {
      confidence -= 0.2;
    }
    
    // Adjust based on sensitivity profile
    const sensitivity = this.options.emotionalContext.sensitivityProfile;
    if (sensitivity?.emotionalVolatilityFactor) {
      confidence *= (2 - sensitivity.emotionalVolatilityFactor);
    }
    
    return Math.max(0.1, Math.min(1, confidence));
  }

  // Emotional resonance operations
  applyResonanceAdjustment(factor: number): this {
    this.points = this.points.map(point => ({
      ...point,
      value: point.value * (1 + (point.resonance! - 0.5) * factor)
    }));
    return this;
  }

  emotionalStateFilter(states: EmotionalState[]): TimeSeries {
    return new TimeSeries(
      this.points.filter(point => states.includes(point.emotionalState!)),
      this.options
    );
  }

  resonanceRange(min: number, max: number): TimeSeries {
    return new TimeSeries(
      this.points.filter(point => 
        point.resonance! >= min && point.resonance! <= max
      ),
      this.options
    );
  }

  // Data normalization
  normalize(): this {
    if (this.points.length === 0) return this;

    // Calculate min and max
    const min = this.min();
    const max = this.max();
    const range = max - min;

    if (range === 0) return this; // Avoid division by zero

    // Normalize values
    this.points.forEach((point) => {
      point.value = (point.value - min) / range;
    });

    return this;
  }

  denormalize(): this {
    if (this.originalValues.length !== this.points.length) {
      throw new Error('Original values not preserved for denormalization');
    }

    this.points.forEach((point, index) => {
      point.value = this.originalValues[index];
    });

    return this;
  }

  // Data transformation
  resample(frequency: Frequency, method: AggregationMethod): TimeSeries {
    if (this.points.length === 0) return new TimeSeries();

    // Group points by time interval
    const groups = this.groupByFrequency(frequency);

    // Aggregate each group
    const resampledPoints: TimeSeriesPoint[] = [];
    for (const [interval, points] of Object.entries(groups)) {
      const aggregated = this.aggregatePoints(points, method);
      resampledPoints.push({
        ...aggregated,
        timestamp: new Date(parseInt(interval, 10))
      });
    }

    return new TimeSeries(resampledPoints, this.options);
  }

  private groupByFrequency(frequency: Frequency): Record<number, TimeSeriesPoint[]> {
    const groups: Record<number, TimeSeriesPoint[]> = {};

    this.points.forEach(point => {
      const intervalStart = this.getIntervalStart(point.timestamp, frequency);
      const intervalKey = intervalStart.getTime();

      if (!groups[intervalKey]) {
        groups[intervalKey] = [];
      }

      groups[intervalKey].push(point);
    });

    return groups;
  }

  private getIntervalStart(timestamp: Date, frequency: Frequency): Date {
    const date = new Date(timestamp);
    
    switch (frequency) {
      case 'millisecond':
        return new Date(
          date.getFullYear(),
          date.getMonth(),
          date.getDate(), 
          date.getHours(),
          date.getMinutes(),
          date.getSeconds(),
          date.getMilliseconds()
        );
      
      case 'second':
        return new Date(
          date.getFullYear(),
          date.getMonth(),
          date.getDate(), 
          date.getHours(),
          date.getMinutes(),
          date.getSeconds()
        );
      
      case 'minute':
        return new Date(
          date.getFullYear(),
          date.getMonth(),
          date.getDate(), 
          date.getHours(),
          date.getMinutes()
        );
      
      case 'hour':
        return new Date(
          date.getFullYear(),
          date.getMonth(),
          date.getDate(), 
          date.getHours()
        );
      
      case 'day':
        return new Date(date.getFullYear(), date.getMonth(), date.getDate());
      
      case 'week': {
        const day = date.getDay();
        const diff = date.getDate() - day + (day === 0 ? -6 : 1);
        return new Date(date.setDate(diff));
      }
      
      case 'month':
        return new Date(date.getFullYear(), date.getMonth(), 1);
      
      case 'quarter': {
        const quarter = Math.floor(date.getMonth() / 3);
        return new Date(date.getFullYear(), quarter * 3, 1);
      }
      
      case 'year':
        return new Date(date.getFullYear(), 0, 1);
      
      default:
        return date;
    }
  }

  // Return aggregate WITHOUT timestamp; callers add their own timestamp
  private aggregatePoints(
    points: TimeSeriesPoint[],
    method: AggregationMethod
  ): Omit<TimeSeriesPoint, 'timestamp'> {
    if (points.length === 0) {
      throw new Error('Cannot aggregate empty points array');
    }

    switch (method) {
      case 'mean':
        return {
          value: points.reduce((sum, p) => sum + p.value, 0) / points.length,
          resonance: points.reduce((sum, p) => sum + (p.resonance || 0), 0) / points.length,
          emotionalState: this.mostCommonEmotionalState(points),
          confidence: points.reduce((sum, p) => sum + (p.confidence || 0.8), 0) / points.length
        };
      
      case 'sum':
        return {
          value: points.reduce((sum, p) => sum + p.value, 0),
          resonance: points.reduce((sum, p) => sum + (p.resonance || 0), 0) / points.length,
          emotionalState: this.mostCommonEmotionalState(points),
          confidence: points.reduce((sum, p) => sum + (p.confidence || 0.8), 0) / points.length
        };
      
      case 'min':
        return {
          value: Math.min(...points.map(p => p.value)),
          resonance: Math.min(...points.map(p => p.resonance || 0)),
          emotionalState: this.mostCommonEmotionalState(points),
          confidence: Math.min(...points.map(p => p.confidence || 0.8))
        };
      
      case 'max':
        return {
          value: Math.max(...points.map(p => p.value)),
          resonance: Math.max(...points.map(p => p.resonance || 0)),
          emotionalState: this.mostCommonEmotionalState(points),
          confidence: Math.max(...points.map(p => p.confidence || 0.8))
        };
      
      case 'first':
        return {
          value: points[0].value,
          resonance: points[0].resonance,
          emotionalState: points[0].emotionalState,
          confidence: points[0].confidence
        };
      
      case 'last': {
        const last = points[points.length - 1];
        return {
          value: last.value,
          resonance: last.resonance,
          emotionalState: last.emotionalState,
          confidence: last.confidence
        };
      }
      
      case 'resonance-weighted': {
        const totalResonance = points.reduce(
          (sum, p) => sum + (p.resonance || 0.5),
          0
        );
        const weightedValue = points.reduce(
          (sum, p) => sum + p.value * (p.resonance || 0.5),
          0
        ) / (totalResonance || 1);
        
        return {
          value: weightedValue,
          resonance: totalResonance / points.length,
          emotionalState: this.mostCommonEmotionalState(points),
          confidence: points.reduce(
            (sum, p) => sum + (p.confidence || 0.8),
            0
          ) / points.length
        };
      }
      
      case 'emotional-state': {
        const primaryState = this.mostCommonEmotionalState(points);
        const statePoints = points.filter(p => p.emotionalState === primaryState);
        return this.aggregatePoints(statePoints, 'mean');
      }
      
      default: {
        const p = points[0];
        return {
          value: p.value,
          resonance: p.resonance,
          emotionalState: p.emotionalState,
          confidence: p.confidence
        };
      }
    }
  }

  private mostCommonEmotionalState(points: TimeSeriesPoint[]): EmotionalState {
    const stateCounts: Record<string, number> = {};
    
    points.forEach(point => {
      const state = point.emotionalState || 'neutral';
      stateCounts[state] = (stateCounts[state] || 0) + 1;
    });
    
    return Object.entries(stateCounts).sort((a, b) => b[1] - a[1])[0][0] as EmotionalState;
  }

  // Data analysis
  min(): number {
    return this.points.length 
      ? Math.min(...this.points.map(p => p.value))
      : 0;
  }

  max(): number {
    return this.points.length 
      ? Math.max(...this.points.map(p => p.value))
      : 0;
  }

  mean(): number {
    return this.points.length 
      ? this.points.reduce((sum, p) => sum + p.value, 0) / this.points.length
      : 0;
  }

  weightedMean(resonanceWeight: number = 1): number {
    if (this.points.length === 0) return 0;
    
    const totalWeight = this.points.reduce(
      (sum, p) => sum + (p.resonance || 0.5) ** resonanceWeight,
      0
    );
    
    const weightedSum = this.points.reduce(
      (sum, p) => sum + p.value * (p.resonance || 0.5) ** resonanceWeight,
      0
    );
    
    return weightedSum / (totalWeight || 1);
  }

  emotionalVolatility(): number {
    if (this.points.length < 2) return 0;
    
    let stateChanges = 0;
    let lastState = this.points[0].emotionalState;
    
    for (let i = 1; i < this.points.length; i++) {
      if (this.points[i].emotionalState !== lastState) {
        stateChanges++;
        lastState = this.points[i].emotionalState;
      }
    }
    
    return stateChanges / (this.points.length - 1);
  }

  // Rolling window operations
  rollingWindow(windowSize: number, method: AggregationMethod): TimeSeries {
    if (windowSize <= 0 || windowSize > this.points.length) {
      throw new Error('Invalid window size');
    }

    const newPoints: TimeSeriesPoint[] = [];
    
    for (let i = 0; i <= this.points.length - windowSize; i++) {
      const windowPoints = this.points.slice(i, i + windowSize);
      const aggregated = this.aggregatePoints(windowPoints, method);
      
      newPoints.push({
        ...aggregated,
        timestamp: this.points[i + Math.floor(windowSize / 2)].timestamp
      });
    }

    return new TimeSeries(newPoints, this.options);
  }

  // Data compression
  private compress(): void {
    if (this.options.compression === 'none' || this.points.length < 1000) {
      return;
    }

    try {
      if (this.options.compression === 'lossless') {
        this.applyLosslessCompression();
      } else {
        this.applyLossyCompression();
      }
    } catch (error: any) {
      DogsBod_i.logError?.('TIME_SERIES_COMPRESSION_FAILED', error);
      // Fall back to no compression
      this.options.compression = 'none';
    }
  }

  private applyLosslessCompression(): void {
    // Simple deduplication for now
    const uniquePoints: TimeSeriesPoint[] = [];
    const seenValues = new Set<number>();
    
    for (const point of this.points) {
      const valueKey = point.value.toFixed(4);
      const numeric = parseFloat(valueKey);
      if (!seenValues.has(numeric)) {
        seenValues.add(numeric);
        uniquePoints.push(point);
      }
    }
    
    this.points = uniquePoints;
  }

  private applyLossyCompression(): void {
    const maxPoints = this.options.maxDataPoints || 1000;
    if (this.points.length <= maxPoints) return;
    
    const step = Math.ceil(this.points.length / maxPoints);
    const compressedPoints: TimeSeriesPoint[] = [];
    
    for (let i = 0; i < this.points.length; i += step) {
      const window = this.points.slice(i, i + step);
      const aggregated = this.aggregatePoints(window, 'mean');
      compressedPoints.push({
        ...aggregated,
        timestamp: this.points[i].timestamp
      });
    }
    
    this.points = compressedPoints;
  }

  // Emotional integrity verification
  private async calculateEmotionalSignature(): Promise<void> {
    if (this.points.length === 0) {
      this.emotionalSignature = null;
      return;
    }

    try {
      const signatureData = {
        points: this.points.map(p => ({
          value: p.value,
          resonance: p.resonance,
          emotionalState: p.emotionalState
        })),
        options: this.options
      };

      this.emotionalSignature = await this.encryptResonancePayload(signatureData);
    } catch (error: any) {
      DogsBod_i.logWarning?.('EMOTIONAL_SIGNATURE_FAILED', error);
      this.emotionalSignature = null;
    }
  }

  private async encryptResonancePayload(payload: any): Promise<string> {
    const soulprint = await getSoulprint();
    const timestamp = Date.now();
    const raw = `${soulprint}|${timestamp}|${JSON.stringify(payload)}`;
    return raw
      .split('')
      .map(c => c.charCodeAt(0) ^ 0x55)
      .join('-');
  }

  private async decryptResonancePayload(signature: string): Promise<any | null> {
    try {
      const decoded = signature
        .split('-')
        .map(n => String.fromCharCode(parseInt(n, 10) ^ 0x55))
        .join('');

      const [soulprint, timestampStr, dataStr] = decoded.split('|');
      const currentSoulprint = await getSoulprint();
      const timestamp = Number(timestampStr);

      if (!Number.isFinite(timestamp)) return null;
      if (soulprint !== currentSoulprint) return null;
      if (Date.now() - timestamp > 600000) return null; // 10 minutes

      return JSON.parse(dataStr);
    } catch {
      return null;
    }
  }

  async verifyEmotionalIntegrity(): Promise<boolean> {
    if (!this.emotionalSignature) {
      return false;
    }

    try {
      const decrypted = await this.decryptResonancePayload(this.emotionalSignature);
      if (!decrypted || !decrypted.points) return false;
      
      // Check point count
      if (decrypted.points.length !== this.points.length) {
        return false;
      }
      
      // Check each point
      for (let i = 0; i < this.points.length; i++) {
        const current = this.points[i];
        const original = decrypted.points[i];
        
        if (
          current.value !== original.value ||
          current.resonance !== original.resonance ||
          current.emotionalState !== original.emotionalState
        ) {
          return false;
        }
      }
      
      return true;
    } catch {
      return false;
    }
  }

  // Neurodiverse-friendly data access
  getSimplifiedSeries(maxPoints: number = 50): TimeSeries {
    if (this.points.length <= maxPoints) {
      return this;
    }

    const step = Math.ceil(this.points.length / maxPoints);
    const simplifiedPoints: TimeSeriesPoint[] = [];
    
    for (let i = 0; i < this.points.length; i += step) {
      simplifiedPoints.push(this.points[i]);
    }
    
    return new TimeSeries(simplifiedPoints, {
      ...this.options,
      compression: 'lossy'
    });
  }

  // Getters
  get length(): number {
    return this.points.length;
  }

  get timestamps(): Date[] {
    return this.points.map(p => p.timestamp);
  }

  get values(): number[] {
    return this.points.map(p => p.value);
  }

  get resonances(): number[] {
    return this.points.map(p => p.resonance || 0.5);
  }

  get emotionalStates(): EmotionalState[] {
    return this.points.map(p => p.emotionalState || 'neutral');
  }

  // Serialization
  toJSON(): any {
    return {
      points: this.points.map(p => ({
        ...p,
        timestamp: p.timestamp.toISOString()
      })),
      options: this.options,
      emotionalSignature: this.emotionalSignature
    };
  }

  static fromJSON(json: any): TimeSeries {
    const points = json.points.map((p: any) => ({
      ...p,
      timestamp: new Date(p.timestamp)
    }));
    
    const series = new TimeSeries(points, json.options);
    series.emotionalSignature = json.emotionalSignature || null;
    return series;
  }

  // Error handling and resilience
  private handleError(error: Error, context: string): void {
    DogsBod_i.logError?.(
      `TIME_SERIES_${context.toUpperCase()}_FAILURE`,
      error
    );
    
    if (context === 'critical') {
      CaptainFailSafe.triggerRecovery?.('TIME_SERIES_FAILURE');
      applyToneSofteners(
        'TimeSeries operation failed',
        'critical' as any
      );
    } else {
      applyToneSofteners(
        'TimeSeries encountered an issue',
        'medium' as any
      );
    }
  }
}
