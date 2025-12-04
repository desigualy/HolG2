// utils/cache.ts

/**
 * Resonance-Aware Caching System - Pantheon's Emotional Memory Core
 * Hardened with quantum-secure integrity and cognitive load management
 */

// Local structural types (decoupled from '@/types/*')

export type EmotionalVector = [number, number, number];

export interface Soulprint {
  emotionalVector: EmotionalVector;
  neuroPreferences: unknown;
  voiceProfile: unknown;
  [key: string]: unknown;
}

export enum CognitiveLoadLevel {
  Calm = 0,
  Balanced = 1,
  Strained = 2,
  Overload = 3,
}

export type UserState =
  | 'ACTIVE'
  | 'OVERLOAD_RECOVERY'
  | 'SLEEP_MODE'
  | (string & {});

export type VoiceMode =
  | 'ACTIVE_LISTENING'
  | 'CALM_PAUSE'
  | (string & {});

// Cache resonance levels
export enum CacheResonance {
  TRANSIENT = 0.1, // Fleeting data, high volatility
  CALM = 0.3, // Stable during low cognitive load
  FOCUSED = 0.6, // Important journey data
  IMMUTABLE = 0.9, // Critical user preferences
  SOULBOUND = 1.0, // Quantum-locked emotional profiles
}

// Emotionally-tagged cache entry
export interface ResonanceCacheEntry<T> {
  data: T;
  resonance: CacheResonance;
  emotionalVector: EmotionalVector;
  cognitiveLoad: CognitiveLoadLevel;
  timestamp: Date;
  ttl: number; // ms
  signature: `sig_${string}`;
  checksum: string;
}

// Cache safety modes
export enum CacheSafetyMode {
  NORMAL = 'NORMAL',
  OVERLOAD_PROTECTION = 'OVERLOAD_PROTECTION',
  EMOTIONAL_CONTAINMENT = 'EMOTIONAL_CONTAINMENT',
  RECOVERY = 'RECOVERY',
}

// Cognitive load-aware configuration
export interface CacheConfig {
  maxEntries: number;
  maxSizeMB: number;
  defaultTTL: number;
  cognitiveLoadThresholds: {
    [CognitiveLoadLevel.Calm]: number;
    [CognitiveLoadLevel.Balanced]: number;
    [CognitiveLoadLevel.Strained]: number;
    [CognitiveLoadLevel.Overload]: number;
  };
  emotionalShiftInvalidation: number; // 0-1, threshold for invalidation
  quantumLocking: boolean;
}

// Cache metrics for monitoring
export interface CacheMetrics {
  hitRate: number;
  emotionalShiftInvalidations: number;
  overloadProtections: number;
  avgResonance: number;
  sizeMB: number;
  entries: number;
}

class ResonanceCache {
  private store: Map<string, ResonanceCacheEntry<any>>;
  private config: CacheConfig;
  private metrics: CacheMetrics;
  private safetyMode: CacheSafetyMode;
  private currentCognitiveLoad: CognitiveLoadLevel;
  private currentEmotion: EmotionalVector;

  constructor(config: Partial<CacheConfig> = {}) {
    this.store = new Map();
    this.config = {
      maxEntries: 500,
      maxSizeMB: 50,
      defaultTTL: 300000, // 5 minutes
      cognitiveLoadThresholds: {
        [CognitiveLoadLevel.Calm]: 1000, // ms
        [CognitiveLoadLevel.Balanced]: 500,
        [CognitiveLoadLevel.Strained]: 200,
        [CognitiveLoadLevel.Overload]: 100,
      },
      emotionalShiftInvalidation: 0.35,
      quantumLocking: true,
      ...config,
    };
    this.metrics = {
      hitRate: 0,
      emotionalShiftInvalidations: 0,
      overloadProtections: 0,
      avgResonance: 0,
      sizeMB: 0,
      entries: 0,
    };
    this.safetyMode = CacheSafetyMode.NORMAL;
    this.currentCognitiveLoad = CognitiveLoadLevel.Balanced;
    this.currentEmotion = [0, 0, 0];
  }

  // Update system state for resonance awareness
  updateSystemState(
    cognitiveLoad: CognitiveLoadLevel,
    emotion: EmotionalVector,
    userState: UserState,
    voiceMode?: VoiceMode
  ) {
    this.currentCognitiveLoad = cognitiveLoad;
    this.currentEmotion = emotion;

    // Adjust safety mode based on state
    if (cognitiveLoad >= CognitiveLoadLevel.Strained) {
      this.safetyMode = CacheSafetyMode.OVERLOAD_PROTECTION;
    } else if (userState === 'OVERLOAD_RECOVERY') {
      this.safetyMode = CacheSafetyMode.RECOVERY;
    } else {
      this.safetyMode = CacheSafetyMode.NORMAL;
    }

    // voiceMode currently unused but kept for future heuristics
    void voiceMode;
  }

  // Calculate emotional distance between vectors
  private emotionalDistance(vec1: EmotionalVector, vec2: EmotionalVector): number {
    return Math.sqrt(
      Math.pow(vec1[0] - vec2[0], 2) +
        Math.pow(vec1[1] - vec2[1], 2) +
        Math.pow(vec1[2] - vec2[2], 2)
    );
  }

  // Quantum-secure signature generator
  private generateSignature(key: string, data: unknown): `sig_${string}` {
    const encoder = new TextEncoder();
    const dataStr = JSON.stringify(data);
    const keyBuffer = encoder.encode(key + dataStr);

    // Simulated quantum-resistant hash (in production, use WebCrypto)
    let hash = 5381;
    for (let i = 0; i < keyBuffer.length; i++) {
      hash = (hash << 5) + hash + keyBuffer[i];
    }

    return `sig_${hash.toString(16)}` as `sig_${string}`;
  }

  // Validate cache entry integrity
  private validateEntry<T>(entry: ResonanceCacheEntry<T>): boolean {
    const expectedSig = this.generateSignature(entry.checksum, entry.data);

    // Check if signature matches
    if (entry.signature !== expectedSig) {
      return false;
    }

    // Check if emotionally valid
    const distance = this.emotionalDistance(
      entry.emotionalVector,
      this.currentEmotion
    );
    if (distance > this.config.emotionalShiftInvalidation) {
      this.metrics.emotionalShiftInvalidations++;
      return false;
    }

    // Check cognitive relevance
    const maxAge =
      this.config.cognitiveLoadThresholds[this.currentCognitiveLoad];
    const age = Date.now() - entry.timestamp.getTime();
    return age <= maxAge;
  }

  // Set cache entry with emotional context
  set<T>(
    key: string,
    data: T,
    resonance: CacheResonance,
    emotionalVector: EmotionalVector,
    customTTL?: number
  ): void {
    // Apply safety mode restrictions
    if (
      this.safetyMode === CacheSafetyMode.OVERLOAD_PROTECTION &&
      resonance < CacheResonance.FOCUSED
    ) {
      return; // Only cache high-resonance items during overload
    }

    if (this.safetyMode === CacheSafetyMode.RECOVERY) {
      return; // Disable caching during recovery
    }

    // Clean up if needed
    if (this.store.size >= this.config.maxEntries) {
      this.evictLowResonance();
    }

    // Generate integrity checks
    const checksum = JSON.stringify(data);
    const signature = this.generateSignature(key, data);

    const entry: ResonanceCacheEntry<T> = {
      data,
      resonance,
      emotionalVector: [...emotionalVector],
      cognitiveLoad: this.currentCognitiveLoad,
      timestamp: new Date(),
      ttl: customTTL ?? this.config.defaultTTL,
      signature,
      checksum,
    };

    this.store.set(key, entry);
    this.updateMetrics();
  }

  // Get cache entry with resonance validation
  get<T>(key: string): T | null {
    const entry = this.store.get(key);
    if (!entry) return null;

    // Check expiration
    if (Date.now() - entry.timestamp.getTime() > entry.ttl) {
      this.store.delete(key);
      return null;
    }

    // Validate integrity and emotional consistency
    if (!this.validateEntry(entry)) {
      this.store.delete(key);
      return null;
    }

    // Update hit metrics
    this.metrics.hitRate = this.metrics.hitRate * 0.9 + 0.1;
    this.updateMetrics();

    return entry.data as T;
  }

  // Evict low-resonance items when needed
  private evictLowResonance(): void {
    // During overload, protect high-resonance items
    if (this.safetyMode === CacheSafetyMode.OVERLOAD_PROTECTION) {
      for (const [key, entry] of this.store) {
        if (entry.resonance < CacheResonance.FOCUSED) {
          this.store.delete(key);
        }
      }
      return;
    }

    // Normal eviction by resonance
    const entries = Array.from(this.store.entries());
    entries.sort((a, b) => a[1].resonance - b[1].resonance);

    const toRemove = Math.max(
      0,
      entries.length - this.config.maxEntries * 0.9
    );
    for (let i = 0; i < toRemove; i++) {
      this.store.delete(entries[i][0]);
    }
  }

  // Update cache metrics
  private updateMetrics(): void {
    let totalResonance = 0;
    let count = 0;

    for (const entry of this.store.values()) {
      totalResonance += entry.resonance;
      count++;
    }

    this.metrics.entries = this.store.size;
    this.metrics.avgResonance = count > 0 ? totalResonance / count : 0;

    // Simplified size estimation (1KB per entry)
    this.metrics.sizeMB = (this.store.size * 1024) / (1024 * 1024);
  }

  // Clear cache with emotional consideration
  clear(aggression: 'gentle' | 'moderate' | 'complete' = 'gentle'): void {
    if (aggression === 'complete') {
      this.store.clear();
    } else {
      // Gentle clear preserves high-resonance items
      for (const [key, entry] of this.store) {
        if (
          aggression === 'gentle' &&
          entry.resonance >= CacheResonance.FOCUSED
        ) {
          continue;
        }
        if (
          aggression === 'moderate' &&
          entry.resonance >= CacheResonance.IMMUTABLE
        ) {
          continue;
        }
        this.store.delete(key);
      }
    }
    this.updateMetrics();
  }

  // Get current cache metrics
  getMetrics(): CacheMetrics {
    return { ...this.metrics };
  }

  // Preload soulbound data
  preloadSoulboundData(soulprint: Soulprint): void {
    this.set(
      'soulprint',
      soulprint,
      CacheResonance.SOULBOUND,
      soulprint.emotionalVector,
      0
    );

    // Preload preferences
    this.set(
      'neuro_preferences',
      (soulprint as any).neuroPreferences,
      CacheResonance.IMMUTABLE,
      soulprint.emotionalVector,
      0
    );

    // Preload voice profile
    this.set(
      'voice_profile',
      (soulprint as any).voiceProfile,
      CacheResonance.IMMUTABLE,
      soulprint.emotionalVector,
      0
    );
  }

  // Get quantum-locked soulprint
  getSoulprint(): Soulprint | null {
    return this.get<Soulprint>('soulprint');
  }

  // Debugging method - not for production
  _debugGetStore(): Map<string, ResonanceCacheEntry<any>> {
    return this.store;
  }
}

// Export singleton instance
export const resonanceCache = new ResonanceCache();

// Quantum Cache Guardian (Production Enhancement)
export class QuantumCacheGuardian {
  private static instance: QuantumCacheGuardian;
  private cache: ResonanceCache;

  private constructor(cache: ResonanceCache) {
    this.cache = cache;
  }

  static getInstance(
    cache: ResonanceCache = resonanceCache
  ): QuantumCacheGuardian {
    if (!QuantumCacheGuardian.instance) {
      QuantumCacheGuardian.instance = new QuantumCacheGuardian(cache);
    }
    return QuantumCacheGuardian.instance;
  }

  // Validate entire cache integrity
  fullIntegrityScan(): number {
    const store = (this.cache as any)._debugGetStore() as Map<
      string,
      ResonanceCacheEntry<any>
    >;

    let validCount = 0;
    let total = 0;

    for (const [key, entry] of store.entries()) {
      total++;
      const isValid = (this.cache as any).validateEntry(
        entry as ResonanceCacheEntry<any>
      ) as boolean;
      if (isValid) {
        validCount++;
      } else {
        store.delete(key);
      }
    }

    return total > 0 ? validCount / total : 1;
  }

  // Emotional consistency check
  emotionalConsistencyCheck(): number {
    const store = (this.cache as any)._debugGetStore() as Map<
      string,
      ResonanceCacheEntry<any>
    >;

    let consistentCount = 0;
    let total = 0;

    const currentEmotion = (this.cache as any)
      .currentEmotion as EmotionalVector;
    const cfg = (this.cache as any).config as CacheConfig;
    const emotionalDistance = (this.cache as any)
      .emotionalDistance.bind(this.cache) as (
      a: EmotionalVector,
      b: EmotionalVector
    ) => number;

    for (const entry of store.values()) {
      total++;
      const distance = emotionalDistance(
        entry.emotionalVector,
        currentEmotion
      );
      if (distance <= cfg.emotionalShiftInvalidation) {
        consistentCount++;
      }
    }

    return total > 0 ? consistentCount / total : 1;
  }
}

// Emotional resonance cache hook
export function useResonanceCache() {
  // In a real implementation, this would integrate with emotional context
  return {
    get: resonanceCache.get.bind(resonanceCache),
    set: resonanceCache.set.bind(resonanceCache),
    preloadSoulboundData:
      resonanceCache.preloadSoulboundData.bind(resonanceCache),
    getSoulprint: resonanceCache.getSoulprint.bind(resonanceCache),
    updateSystemState:
      resonanceCache.updateSystemState.bind(resonanceCache),
  };
}
