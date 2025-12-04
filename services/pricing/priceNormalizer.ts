// services/pricing/priceNormalizer.ts

import * as emotionalModule from '../emotional/emotionalStateService';

const HISTORICAL_INDEX_TTL = 86_400; // 24 hours in seconds

// ---------- Local structural types (decoupled from '@/types/*') ----------

type ResonanceLevel = 'calm' | 'engaged' | 'stressed' | 'overwhelmed';

type EmotionalState = {
  resonanceLevel: ResonanceLevel;
  cognitiveLoad: number; // 0–1
};

export type PriceData = {
  price: number;
  currency: string;
  meta?: {
    originalPrice?: number;
    originalCurrency?: string;
    [key: string]: any;
  };
  [key: string]: any;
};

export type NormalizationFactors = {
  inflation: number;
  seasonality: number;
  emotional: number;
};

type ExchangeRateCacheEntry = {
  value: number;
  expires: number;
};

type HistoricalIndexCacheEntry = {
  value: number;
  expires: number;
};

// ---------- Local Quantum helper (stubbed but deterministic) ----------

class QuantumFallback {
  async connect(): Promise<void> {
    // Real implementation can wire to remote quantum/ML pricing later
    return;
  }

  stabilizeValue(value: number): number {
    // Simple numeric smoothing – round to 2dp
    return Math.round(value * 100) / 100;
  }

  async getExchangeRate(_currency: string): Promise<number> {
    // Loud fail if you rely on this without providing real wiring
    throw new Error('QuantumFallback.getExchangeRate not implemented');
  }

  async getExchangeRates(): Promise<
    Array<{ currency: string; rate: number; ttl?: number }>
  > {
    // Optional bulk endpoint; safe default is “no extra data”
    return [];
  }

  async getNormalizationFactors(): Promise<NormalizationFactors> {
    // Safe defaults – no adjustment
    return {
      inflation: 1.0,
      seasonality: 1.0,
      emotional: 1.0,
    };
  }

  getHistoricalIndex(): number {
    // Fallback historical index
    return 1.0;
  }
}

// ---------- PriceNormalizer implementation ----------

export class PriceNormalizer {
  private static instance: PriceNormalizer;

  private quantum: QuantumFallback;
  private exchangeRates: Map<string, number> = new Map();
  private normalizationFactors: NormalizationFactors = {
    inflation: 1.02,
    seasonality: 1.0,
    emotional: 1.0,
  };

  private lastCurrencyUpdate = 0;
  private lastFactorUpdate = 0;

  private rateCache: Map<string, ExchangeRateCacheEntry> = new Map();
  private historicalIndexCache: HistoricalIndexCacheEntry | null = null;

  private constructor() {
    this.quantum = new QuantumFallback();
  }

  public static getInstance(): PriceNormalizer {
    if (!PriceNormalizer.instance) {
      PriceNormalizer.instance = new PriceNormalizer();
    }
    return PriceNormalizer.instance;
  }

  public async initialize(): Promise<void> {
    await this.quantum.connect();
    await this.updateExchangeRatesIfNeeded();
    await this.updateNormalizationFactors();
  }

  // ---------- Main API ----------

  public async normalize(priceData: PriceData): Promise<PriceData> {
    this.validatePriceData(priceData);

    // Defensive copy
    const normalized: PriceData = {
      ...priceData,
      meta: { ...(priceData.meta ?? {}) },
    };

    // Convert to base currency (USD) if needed
    if (normalized.currency.toUpperCase() !== 'USD') {
      normalized.meta!.originalCurrency = normalized.currency.toUpperCase();
      normalized.meta!.originalPrice = normalized.price;

      normalized.price = await this.convertToUSD(
        normalized.price,
        normalized.currency,
      );
      normalized.currency = 'USD';
    } else {
      normalized.currency = 'USD';
    }

    // Apply historical normalization
    normalized.price = this.applyHistoricalNormalization(normalized.price);

    // Quantum stabilization
    normalized.price = this.quantum.stabilizeValue(normalized.price);

    // Emotional adjustments
    normalized.price = this.applyEmotionalAdjustments(normalized.price);

    // Return normalized price data (keep pricing decoupled from UI mappings)
    return normalized;
  }

  public async normalizeBatch(priceData: PriceData[]): Promise<PriceData[]> {
    priceData.forEach((data) => this.validatePriceData(data));
    await this.updateExchangeRatesIfNeeded();
    return Promise.all(priceData.map((d) => this.normalize(d)));
  }

  // ---------- Currency & historical index ----------

  private async convertToUSD(amount: number, currency: string): Promise<number> {
    const rate = await this.getExchangeRate(currency);
    if (rate <= 0) {
      throw new Error(`Invalid exchange rate for ${currency}`);
    }
    return amount * rate;
  }

  private async getExchangeRate(currency: string): Promise<number> {
    const code = currency.toUpperCase();
    const cacheKey = `exchange-rate:${code}`;

    const cached = this.rateCache.get(cacheKey);
    if (cached && cached.expires > Date.now()) {
      return cached.value;
    }

    if (this.exchangeRates.has(code)) {
      return this.exchangeRates.get(code)!;
    }

    const rate = await this.quantum.getExchangeRate(code);
    if (rate <= 0 || !Number.isFinite(rate)) {
      throw new Error(`Invalid rate received for ${code}`);
    }

    this.exchangeRates.set(code, rate);
    this.rateCache.set(cacheKey, {
      value: rate,
      expires: Date.now() + 3_600_000, // 1 hour
    });

    return rate;
  }

  private applyHistoricalNormalization(price: number): number {
    const index = this.getHistoricalIndex();
    return price * index;
  }

  private getHistoricalIndex(): number {
    const now = Date.now();

    if (this.historicalIndexCache && this.historicalIndexCache.expires > now) {
      return this.historicalIndexCache.value;
    }

    const index =
      this.normalizationFactors.inflation *
      this.normalizationFactors.seasonality;

    this.historicalIndexCache = {
      value: index,
      expires: now + HISTORICAL_INDEX_TTL * 1000,
    };

    return index;
  }

  private async updateExchangeRatesIfNeeded(): Promise<void> {
    const now = Date.now();
    if (now - this.lastCurrencyUpdate < 3_600_000) {
      return; // < 1 hour
    }

    try {
      const rates = await this.quantum.getExchangeRates();
      for (const { currency, rate, ttl } of rates) {
        const code = currency.toUpperCase();
        if (rate > 0 && Number.isFinite(rate)) {
          this.exchangeRates.set(code, rate);
          this.rateCache.set(`exchange-rate:${code}`, {
            value: rate,
            expires: now + (ttl ?? 3600) * 1000,
          });
        }
      }
      this.lastCurrencyUpdate = now;
    } catch (err) {
      console.error('Exchange rate update failed', err);
    }
  }

  private async updateNormalizationFactors(): Promise<void> {
    const now = Date.now();
    if (now - this.lastFactorUpdate < 86_400_000) {
      return; // < 24 hours
    }

    try {
      const factors = await this.quantum.getNormalizationFactors();

      if (factors.inflation < 0.9 || factors.inflation > 1.2) {
        throw new Error(`Invalid inflation factor: ${factors.inflation}`);
      }
      if (factors.seasonality < 0.5 || factors.seasonality > 2.0) {
        throw new Error(`Invalid seasonality factor: ${factors.seasonality}`);
      }

      this.normalizationFactors = factors;
      this.lastFactorUpdate = now;
      this.historicalIndexCache = null;
    } catch (err) {
      console.error('Factor update failed, falling back to quantum index', err);
      this.normalizationFactors.inflation = this.quantum.getHistoricalIndex();
      this.lastFactorUpdate = now;
      this.historicalIndexCache = null;
    }
  }

  // ---------- Emotional & validation ----------

  private getEmotionState(): EmotionalState {
    const fallback: EmotionalState = {
      resonanceLevel: 'calm',
      cognitiveLoad: 0.3,
    };

    try {
      const svc = (emotionalModule as any).emotionalStateService;
      if (svc && typeof svc.getState === 'function') {
        const state = svc.getState() ?? {};

        const level = (state.resonanceLevel ??
          'calm') as ResonanceLevel | string;
        const cl =
          typeof state.cognitiveLoad === 'number'
            ? state.cognitiveLoad
            : 0.3;

        const allowed: ResonanceLevel[] = [
          'calm',
          'engaged',
          'stressed',
          'overwhelmed',
        ];

        return {
          resonanceLevel: allowed.includes(level as ResonanceLevel)
            ? (level as ResonanceLevel)
            : 'calm',
          cognitiveLoad: Math.min(Math.max(cl, 0), 1),
        };
      }
    } catch (err) {
      console.warn(
        'PriceNormalizer: failed to read emotional state, using fallback',
        err,
      );
    }

    return fallback;
  }

  private applyEmotionalAdjustments(price: number): number {
    const state = this.getEmotionState();

    // Emotional resonance discount
    if (state.resonanceLevel === 'overwhelmed') {
      const discount = 0.98 - state.cognitiveLoad * 0.02;
      const clamped = Math.max(discount, 0.92); // 2–8% discount
      return this.quantum.stabilizeValue(price * clamped);
    }

    // Cognitive-load stabilization
    if (state.cognitiveLoad > 0.7) {
      return this.quantum.stabilizeValue(price);
    }

    return price;
  }

  private validatePriceData(data: PriceData): void {
    if (typeof data.price !== 'number' || Number.isNaN(data.price)) {
      throw new Error('Invalid price value');
    }

    if (data.price <= 0) {
      throw new Error('Price must be positive');
    }

    if (!data.currency || typeof data.currency !== 'string') {
      throw new Error('Currency must be a string');
    }

    const code = data.currency.toUpperCase();
    if (!/^[A-Z]{3}$/.test(code)) {
      throw new Error('Invalid currency format (ISO 4217 required)');
    }

    if (data.meta) {
      const { originalPrice, originalCurrency } = data.meta;

      if (
        originalPrice !== undefined &&
        (typeof originalPrice !== 'number' || Number.isNaN(originalPrice))
      ) {
        throw new Error('Invalid originalPrice in metadata');
      }

      if (
        originalCurrency !== undefined &&
        !/^[A-Z]{3}$/.test(String(originalCurrency).toUpperCase())
      ) {
        throw new Error('Invalid originalCurrency in metadata');
      }
    }
  }

  public getNormalizationFactors(): NormalizationFactors {
    return { ...this.normalizationFactors };
  }

  public async generatePriceHash(priceData: PriceData): Promise<string> {
    const normalized = await this.normalize(priceData);
    const payload = JSON.stringify({
      price: normalized.price,
      currency: normalized.currency,
      timestamp: Date.now(),
    });

    return this.simpleHash(payload);
  }

  // Non-crypto, deterministic hash (edge-safe, no Node crypto dependency)
  private simpleHash(str: string): string {
    let hash = 0;

    for (let i = 0; i < str.length; i++) {
      hash = (hash * 31 + str.charCodeAt(i)) | 0;
    }

    return hash.toString(16);
  }
}

// Export singleton instance
export const priceNormalizer = PriceNormalizer.getInstance();
