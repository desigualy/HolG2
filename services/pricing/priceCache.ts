// services/pricing/priceCache.ts

import * as emotionalModule from '../emotional/emotionalStateService';
import { WhisperProtocol } from '@/lib/security/whisperProtocol';

// ---------- Local structural types (decoupled from '@/types/*') ----------

type ResonanceLevel = 'calm' | 'engaged' | 'stressed' | 'overwhelmed';

export type EmotionalState = {
  resonanceLevel: ResonanceLevel;
  cognitiveLoad: number; // 0–1
};

export type PriceData = {
  price: number;
  currency: string;
  expiresAt?: number;
  // Allow arbitrary upstream fields without caring here
  [key: string]: any;
};

export type CacheConfig = {
  ttl?: number;
  allowStale?: boolean;
};

export type CacheEntry = {
  data: PriceData;
  ttl: number;
  createdAt: number;
  expires: number;
  signature: string;
};

// Simple in-memory cache; we store encrypted JSON strings
type InternalCache = Map<string, string>;

const RESONANCE_TTL_MAP: Record<ResonanceLevel, number> = {
  calm: 300,        // 5 minutes
  engaged: 180,     // 3 minutes
  stressed: 60,     // 1 minute
  overwhelmed: 30,  // 30 seconds
};

// ---------- Local helpers instead of external Quantum / Normalizer ----------

class QuantumFallback {
  async connect(): Promise<void> {
    // No-op stub – real implementation can be wired later
    return;
  }

  async fetchPriceData(_key: string): Promise<PriceData> {
    // Deliberately loud: if you rely on this without providing fetchFn,
    // you’ll see quickly it needs a real implementation.
    throw new Error('QuantumFallback.fetchPriceData not implemented');
  }
}

class PriceNormalizer {
  normalize(data: PriceData): PriceData {
    const normalized: PriceData = { ...data };

    if (typeof normalized.price !== 'number') {
      normalized.price = Number(normalized.price) || 0;
    }

    if (!normalized.currency) {
      normalized.currency = 'USD';
    } else {
      normalized.currency = normalized.currency.toUpperCase();
    }

    return normalized;
  }

  stabilizePrice(price: number): number {
    // Very simple smoothing – round to 2dp
    return Math.round(price * 100) / 100;
  }
}

// ---------- PriceCache implementation ----------

export class PriceCache {
  private static instance: PriceCache;

  private cache: InternalCache;
  private quantumFallback: QuantumFallback;
  private normalizer: PriceNormalizer;

  private cacheHits = 0;
  private cacheMisses = 0;
  private cacheErrors = 0;
  private isInitialized = false;

  private constructor() {
    this.cache = new Map();
    this.quantumFallback = new QuantumFallback();
    this.normalizer = new PriceNormalizer();
  }

  public static getInstance(): PriceCache {
    if (!PriceCache.instance) {
      PriceCache.instance = new PriceCache();
    }
    return PriceCache.instance;
  }

  public async initialize(): Promise<void> {
    if (this.isInitialized) return;

    await this.quantumFallback.connect();

    // Start cache maintenance
    setInterval(() => this.cleanExpired(), 60_000);  // every minute
    setInterval(() => this.sendMetrics(), 300_000);  // every 5 minutes

    this.isInitialized = true;
  }

  // ---------- Core get / set API ----------

  public async get(
    key: string,
    fetchFn?: () => Promise<PriceData>,
    config: CacheConfig = {},
  ): Promise<PriceData> {
    if (!this.isInitialized) {
      await this.initialize();
    }

    const sanitizedKey = this.sanitizeKey(key);
    const emotionState = this.getEmotionState();

    let cacheEntry: CacheEntry | null = null;

    const encrypted = this.cache.get(sanitizedKey);
    if (encrypted) {
      try {
        cacheEntry = this.decryptEntry(encrypted);
      } catch {
        cacheEntry = null;
      }
    }

    // Hit path
    if (cacheEntry && !this.isExpired(cacheEntry, emotionState)) {
      this.cacheHits++;
      this.applyResonancePricing(cacheEntry.data, emotionState);
      return { ...cacheEntry.data };
    }

    // Miss path
    this.cacheMisses++;

    try {
      let priceData: PriceData;

      if (fetchFn) {
        priceData = await fetchFn();
      } else {
        priceData = await this.quantumFallback.fetchPriceData(key);
      }

      const normalized = this.normalizer.normalize(priceData);
      this.validatePriceData(normalized);

      const ttl = this.calculateTTL(emotionState, config);
      const entry = this.createCacheEntry(normalized, ttl);

      this.set(sanitizedKey, entry);

      return { ...normalized };
    } catch (error: unknown) {
      this.cacheErrors++;

      if (cacheEntry && config.allowStale) {
        console.warn('Using stale cache data after error', error);
        this.applyResonancePricing(cacheEntry.data, emotionState);
        return { ...cacheEntry.data };
      }

      const message =
        error instanceof Error ? error.message : 'Unknown error';
      throw new Error(`Price fetch failed: ${message}`);
    }
  }

  public set(key: string, entry: CacheEntry): void {
    if (!this.isInitialized) {
      throw new Error('Cache not initialized');
    }

    const sanitizedKey = this.sanitizeKey(key);
    this.validateCacheEntry(entry);

    const encrypted = this.encryptEntry(entry);
    this.cache.set(sanitizedKey, encrypted);
  }

  public delete(key: string): boolean {
    const sanitizedKey = this.sanitizeKey(key);
    return this.cache.delete(sanitizedKey);
  }

  public invalidatePattern(pattern: RegExp): number {
    const matches: string[] = [];

    for (const k of this.cache.keys()) {
      if (pattern.test(k)) {
        matches.push(k);
      }
    }

    matches.forEach((k) => this.cache.delete(k));
    return matches.length;
  }

  // ---------- Key & crypto helpers ----------

  private sanitizeKey(rawKey: string): string {
    // Basic format sanity
    if (/[^a-zA-Z0-9_\-:.]/.test(rawKey)) {
      throw new Error('Invalid cache key format');
    }

    // Deterministic prefixing – no UUID dependency, no runtime surprises
    return `price:${rawKey}`;
  }

  private encryptEntry(entry: CacheEntry): string {
    const payload = JSON.stringify(entry);

    try {
      const key = process.env.PRICE_CACHE_ENCRYPTION_KEY;
      const maybeEncrypted =
        (WhisperProtocol as any).encrypt?.(payload, key) ??
        (WhisperProtocol as any).seal?.(payload, key);

      if (typeof maybeEncrypted === 'string') {
        return maybeEncrypted;
      }
    } catch (err) {
      console.error(
        'WhisperProtocol encrypt failed, storing plaintext entry',
        err,
      );
    }

    // Fallback: store plain JSON
    return payload;
  }

  private decryptEntry(encrypted: string): CacheEntry {
    let decoded = encrypted;

    try {
      const key = process.env.PRICE_CACHE_ENCRYPTION_KEY;
      const maybeDecrypted =
        (WhisperProtocol as any).decrypt?.(encrypted, key) ??
        (WhisperProtocol as any).open?.(encrypted, key);

      if (typeof maybeDecrypted === 'string') {
        decoded = maybeDecrypted;
      }
    } catch (err) {
      console.warn(
        'WhisperProtocol decrypt failed, assuming plaintext entry',
        err,
      );
    }

    return JSON.parse(decoded) as CacheEntry;
  }

  private createDataSignature(data: PriceData): string {
    // Deterministic, non-crypto hash – fast & edge-safe
    const str = JSON.stringify(data);
    let hash = 0;

    for (let i = 0; i < str.length; i++) {
      hash = (hash * 31 + str.charCodeAt(i)) | 0;
    }

    return hash.toString(16);
  }

  // ---------- TTL, expiry & validation ----------

  private getEmotionState(): EmotionalState {
    const fallback: EmotionalState = {
      resonanceLevel: 'calm',
      cognitiveLoad: 0.3,
    };

    try {
      const svc = (emotionalModule as any).emotionalStateService;
      if (svc && typeof svc.getState === 'function') {
        const state = svc.getState();
        return {
          resonanceLevel: state.resonanceLevel ?? 'calm',
          cognitiveLoad: state.cognitiveLoad ?? 0.3,
        };
      }
    } catch (err) {
      console.warn('Failed to read emotional state, using fallback', err);
    }

    return fallback;
  }

  private isExpired(entry: CacheEntry, emotionState: EmotionalState): boolean {
    // Absolute expiration
    if (Date.now() > entry.expires) return true;

    // Emotion-based TTL overlay
    const emotionTTL =
      RESONANCE_TTL_MAP[emotionState.resonanceLevel] ?? 60;
    const emotionExpiry = entry.createdAt + emotionTTL * 1000;

    return Date.now() > emotionExpiry;
  }

  private calculateTTL(
    emotionState: EmotionalState,
    config: CacheConfig,
  ): number {
    const emotionTTL =
      RESONANCE_TTL_MAP[emotionState.resonanceLevel] ?? 60;

    // Higher cognitive load → slightly longer TTL to reduce churn
    const loadFactor = 1 + emotionState.cognitiveLoad * 0.5;
    const baseTTL = config.ttl ?? emotionTTL;

    return Math.floor(baseTTL * loadFactor);
  }

  private createCacheEntry(data: PriceData, ttl: number): CacheEntry {
    const now = Date.now();
    return {
      data,
      ttl,
      createdAt: now,
      expires: now + ttl * 1000,
      signature: this.createDataSignature(data),
    };
  }

  private validatePriceData(data: PriceData): void {
    if (data.price <= 0) {
      throw new Error('Invalid price value');
    }

    if (!data.currency || !/^[A-Z]{3}$/.test(data.currency)) {
      throw new Error('Invalid currency code');
    }

    if (data.expiresAt && data.expiresAt < Date.now()) {
      throw new Error('Price already expired');
    }
  }

  private validateCacheEntry(entry: CacheEntry): void {
    const checkSignature = this.createDataSignature(entry.data);
    if (checkSignature !== entry.signature) {
      throw new Error('Cache entry signature mismatch');
    }

    if (entry.ttl <= 0) throw new Error('Invalid TTL value');
    if (entry.expires < Date.now()) {
      throw new Error('Entry already expired');
    }
  }

  private applyResonancePricing(
    data: PriceData,
    state: EmotionalState,
  ): void {
    // Cognitive-load smoothing – less jitter when user is stressed
    if (state.cognitiveLoad > 0.7) {
      data.price = this.normalizer.stabilizePrice(data.price);
    }

    // Tiny emotional relief discount when overwhelmed
    if (state.resonanceLevel === 'overwhelmed') {
      data.price = this.normalizer.stabilizePrice(data.price * 0.98);
    }
  }

  // ---------- Maintenance & metrics ----------

  private cleanExpired(): void {
    let cleaned = 0;

    for (const [key, encrypted] of this.cache.entries()) {
      try {
        const entry = this.decryptEntry(encrypted);

        if (Date.now() > entry.expires) {
          this.cache.delete(key);
          cleaned++;
        }
      } catch {
        // Invalid or undecodable entry – drop it
        this.cache.delete(key);
        cleaned++;
      }
    }

    if (cleaned > 0) {
      console.log(`Cleaned ${cleaned} expired price cache entries`);
    }
  }

  private sendMetrics(): void {
    const metrics = {
      hits: this.cacheHits,
      misses: this.cacheMisses,
      errors: this.cacheErrors,
      size: this.cache.size,
      timestamp: Date.now(),
    };

    fetch('/api/monitoring/cache-metrics', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(metrics),
    }).catch(console.error);

    this.cacheHits = 0;
    this.cacheMisses = 0;
    this.cacheErrors = 0;
  }

  public getCacheStats() {
    return {
      hits: this.cacheHits,
      misses: this.cacheMisses,
      errors: this.cacheErrors,
      size: this.cache.size,
    };
  }
}

// Export singleton instance
export const priceCache = PriceCache.getInstance();
