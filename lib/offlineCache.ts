// lib/offlineCache.ts
import { ResonanceCache } from './resonance/resonanceCache';
// Note: we intentionally do NOT import ResonanceLevel as a type here because it is a value export
import { EmotionalState } from '../types/emotional';
import { getSoulprint } from '../utils/soulprintId';
import { WhisperProtocol } from './security/whisperProtocol';
import { neurodiverseTime } from '../utils/neurodiverseTime';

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

export type CacheEntry<T = any> = {
  value: T;
  resonance: number; // 0-1 scale
  emotionalWeight?: number;
  createdAt: number;
  lastAccessed: number;
  ttl?: number; // Time to live in ms
  priority: 'low' | 'medium' | 'high' | 'critical';
  accessCount: number;
  size: number; // Approximate size in bytes
  encrypted: boolean;
  metadata?: Record<string, any>;
};

export type CacheStore = {
  [key: string]: CacheEntry;
};

export type OfflineCacheConfig = {
  maxSizeMB: number;
  resonanceThreshold: number;
  maxAgeHours: number;
  syncInterval: number;
  encryption: 'none' | 'whisper' | 'quantum';
  cognitiveLoadProtection: boolean;
};

export enum CacheError {
  STORE_FULL = 'STORE_FULL',
  RESONANCE_TOO_LOW = 'RESONANCE_TOO_LOW',
  ENCRYPTION_FAILED = 'ENCRYPTION_FAILED',
  DECRYPTION_FAILED = 'DECRYPTION_FAILED',
  ENTRY_EXPIRED = 'ENTRY_EXPIRED',
  OFFLINE_UNAVAILABLE = 'OFFLINE_UNAVAILABLE',
  COGNITIVE_OVERLOAD = 'COGNITIVE_OVERLOAD',
}

// Local resonance level type (mirrors the usage pattern without depending on the value-export)
type OfflineResonanceLevel =
  | 'current'
  | 'low'
  | 'medium'
  | 'high'
  | (string & {});

// =====================
// CONSTANTS
// =====================
const DEFAULT_CONFIG: OfflineCacheConfig = {
  maxSizeMB: 10, // 10MB
  resonanceThreshold: 0.3,
  maxAgeHours: 168, // 1 week
  syncInterval: 5 * 60 * 1000, // 5 minutes
  encryption: 'whisper',
  cognitiveLoadProtection: true,
};

const RESONANCE_CACHE_PREFIX = 'resonance_';
const MAX_ENTRY_SIZE = 1024 * 1024; // 1MB
const MIN_RESONANCE = 0.1;
const COGNITIVE_LOAD_THRESHOLD = 0.8;
const RESONANCE_DECAY_RATE = 0.01; // 1% per day

// =====================
// OFFLINE CACHE SERVICE
// =====================
class OfflineCache {
  private config: OfflineCacheConfig;
  private stores: Record<string, CacheStore> = {};
  private currentSize = 0;
  private syncInterval?: NodeJS.Timeout;
  private resonanceLevel: OfflineResonanceLevel = 'current';
  private emotionalState?: EmotionalState;

  constructor(config: Partial<OfflineCacheConfig> = {}) {
    this.config = { ...DEFAULT_CONFIG, ...config };
    this.initStorage();
    this.startSync();
  }

  // =====================
  // PUBLIC API
  // =====================

  /**
   * Store an item in offline cache
   */
  public async set<T>(
    storeName: string,
    key: string,
    value: T,
    options: {
      ttl?: number;
      resonance?: number;
      emotionalWeight?: number;
      priority?: CacheEntry['priority'];
      encrypt?: boolean;
      metadata?: Record<string, any>;
    } = {}
  ): Promise<void> {
    if (!this.isStorageAvailable()) {
      throw new Error(CacheError.OFFLINE_UNAVAILABLE);
    }

    // Check cognitive load before expensive operations
    if (this.config.cognitiveLoadProtection && this.isCognitiveOverloaded()) {
      throw new Error(CacheError.COGNITIVE_OVERLOAD);
    }

    const {
      ttl,
      resonance,
      emotionalWeight,
      priority = 'medium',
      encrypt,
      metadata,
    } = options;

    // Validate size
    const size = this.calculateSize(value);
    if (size > MAX_ENTRY_SIZE) {
      throw new Error(`Entry exceeds max size of ${MAX_ENTRY_SIZE / 1024}KB`);
    }

    // Check available space
    await this.ensureSpace(size, storeName);

    // Determine resonance
    const finalResonance = await this.calculateResonance(
      resonance,
      emotionalWeight,
      storeName,
      key
    );

    if (finalResonance < this.config.resonanceThreshold) {
      throw new Error(CacheError.RESONANCE_TOO_LOW);
    }

    // Prepare entry
    const entry: CacheEntry<T> = {
      value,
      resonance: finalResonance,
      emotionalWeight,
      createdAt: Date.now(),
      lastAccessed: Date.now(),
      ttl,
      priority,
      accessCount: 0,
      size,
      encrypted: false,
      metadata,
    };

    // Apply encryption if needed
    const processedEntry = encrypt ? await this.processEncryption(entry) : entry;

    // Store entry
    this.storeEntry(storeName, key, processedEntry);
  }

  /**
   * Retrieve an item from offline cache
   */
  public get<T>(storeName: string, key: string): T | null {
    if (!this.stores[storeName]) return null;

    const entry = this.stores[storeName][key];
    if (!entry) return null;

    // Check expiration
    if (this.isEntryExpired(entry)) {
      this.remove(storeName, key);
      return null;
    }

    // Update access metadata
    entry.lastAccessed = Date.now();
    entry.accessCount++;
    this.storeEntry(storeName, key, entry);

    // Apply decryption if needed
    return entry.encrypted ? this.processDecryption(entry) : entry.value;
  }

  /**
   * Remove an item from cache
   */
  public remove(storeName: string, key: string): void {
    if (this.stores[storeName]?.[key]) {
      this.currentSize -= this.stores[storeName][key].size;
      delete this.stores[storeName][key];
      this.persistStore(storeName);
    }
  }

  /**
   * Clear an entire store
   */
  public clearStore(storeName: string): void {
    if (this.stores[storeName]) {
      this.currentSize -= this.calculateStoreSize(storeName);
      this.stores[storeName] = {};
      this.persistStore(storeName);
    }
  }

  /**
   * Preload resonant items for offline use
   */
  public async preloadResonantItems(
    storeName: string,
    minResonance = this.config.resonanceThreshold
  ): Promise<void> {
    const store = this.stores[storeName] || {};
    const keys = Object.keys(store);

    for (const key of keys) {
      if (store[key].resonance >= minResonance) {
        // Access to update lastAccessed time
        this.get(storeName, key);
      }
    }
  }

  /**
   * Update emotional state for resonance tuning
   */
  public async updateEmotionalState(state: EmotionalState): Promise<void> {
    this.emotionalState = state;
    await this.tuneResonanceLevels();
  }

  /**
   * Get cache usage statistics
   */
  public getCacheStats() {
    return {
      totalSize: this.currentSize,
      maxSize: this.config.maxSizeMB * 1024 * 1024,
      storeCount: Object.keys(this.stores).length,
      entryCount: Object.values(this.stores).reduce(
        (sum, store) => sum + Object.keys(store).length,
        0
      ),
    };
  }

  // =====================
  // PRIVATE METHODS
  // =====================

  private initStorage(): void {
    // Load from persistent storage
    if (typeof localStorage !== 'undefined') {
      const cacheData = localStorage.getItem('offlineCache');
      if (cacheData) {
        try {
          const parsed = JSON.parse(cacheData);
          this.stores = parsed.stores || {};
          this.currentSize = parsed.currentSize || 0;
        } catch (error) {
          console.error('Cache load failed, resetting storage');
          localStorage.removeItem('offlineCache');
        }
      }
    }

    // Initialize stores if empty
    if (!this.stores['default']) {
      this.stores['default'] = {};
    }
  }

  private persistStore(storeName: string): void {
    // In a real app, we might use IndexedDB or async storage
    if (typeof localStorage !== 'undefined') {
      try {
        localStorage.setItem(
          'offlineCache',
          JSON.stringify({
            stores: this.stores,
            currentSize: this.currentSize,
          })
        );
      } catch (error) {
        console.error('Cache persist failed:', error);
      }
    }
  }

  private async ensureSpace(
    requiredSize: number,
    currentStore: string
  ): Promise<void> {
    const maxSizeBytes = this.config.maxSizeMB * 1024 * 1024;

    while (this.currentSize + requiredSize > maxSizeBytes) {
      // Find candidate for eviction
      const candidate = this.findEvictionCandidate(currentStore);

      if (!candidate) {
        throw new Error(CacheError.STORE_FULL);
      }

      this.remove(candidate.store, candidate.key);
    }
  }

  private findEvictionCandidate(
    currentStore: string
  ): { store: string; key: string; score: number } | null {
    let candidate: { store: string; key: string; score: number } | null = null;
    let minScore = Infinity;

    for (const [storeName, store] of Object.entries(this.stores)) {
      for (const [key, entry] of Object.entries(store)) {
        if (storeName === currentStore && entry.priority === 'critical') {
          continue; // Never evict critical items from current store
        }

        // Calculate eviction score (lower is better for eviction)
        const age = Date.now() - entry.createdAt;
        const score =
          (1 - entry.resonance) * 0.5 +
          (age / (this.config.maxAgeHours * 3600000)) * 0.3 +
          (1 - this.getPriorityWeight(entry.priority)) * 0.2;

        if (score < minScore) {
          minScore = score;
          candidate = { store: storeName, key, score };
        }
      }
    }

    return candidate;
  }

  private getPriorityWeight(priority: CacheEntry['priority']): number {
    switch (priority) {
      case 'critical':
        return 1.0;
      case 'high':
        return 0.8;
      case 'medium':
        return 0.5;
      case 'low':
        return 0.2;
      default:
        return 0.5;
    }
  }

  private async calculateResonance(
    userResonance: number | undefined,
    emotionalWeight: number | undefined,
    storeName: string,
    key: string
  ): Promise<number> {
    // Use user-provided resonance if available
    if (userResonance !== undefined) {
      return Math.max(MIN_RESONANCE, Math.min(1, userResonance));
    }

    try {
      // Calculate based on emotional weight and context
      let resonance = 0.5; // Default

      if (emotionalWeight !== undefined) {
        resonance = emotionalWeight;
      } else {
        // Contextual resonance from Oracle
        resonance = await (ResonanceCache as any).getContextualResonance(
          `cache:${storeName}:${key}`
        );
      }

      // Adjust based on emotional state
      if (this.emotionalState) {
        const emotionalFactor = this.calculateEmotionalFactor();
        resonance = Math.min(1, resonance * emotionalFactor);
      }

      return Math.max(MIN_RESONANCE, resonance);
    } catch (error) {
      return 0.5; // Fallback resonance
    }
  }

  private calculateEmotionalFactor(): number {
    if (!this.emotionalState) return 1.0;

    // Higher factor when user is calm and focused
    const { calm = 0.5, focus = 0.5 } = this.emotionalState;
    return 0.7 + calm * 0.2 + focus * 0.1;
  }

  private async processEncryption<T>(
    entry: CacheEntry<T>
  ): Promise<CacheEntry<T>> {
    try {
      let encryptedValue: any;

      if (this.config.encryption === 'whisper') {
        encryptedValue = (WhisperProtocol as any).encrypt(
          JSON.stringify(entry.value)
        );
      } else {
        // Quantum encryption would be handled here
        throw new Error('Quantum encryption not implemented');
      }

      return {
        ...entry,
        value: encryptedValue as T,
        encrypted: true,
        size: this.calculateSize(encryptedValue),
      };
    } catch (error) {
      logCognitiveLoad('cache_encryption_failed', 2);
      throw new Error(CacheError.ENCRYPTION_FAILED);
    }
  }

  private processDecryption<T>(entry: CacheEntry<T>): T {
    try {
      if (typeof entry.value !== 'string') {
        throw new Error('Encrypted value must be string');
      }

      let decryptedValue: T;

      if (this.config.encryption === 'whisper') {
        decryptedValue = JSON.parse(
          (WhisperProtocol as any).decrypt(entry.value as string)
        );
      } else {
        throw new Error('Quantum decryption not implemented');
      }

      return decryptedValue;
    } catch (error) {
      logCognitiveLoad('cache_decryption_failed', 2);

      // Emotional fallback - return placeholder instead of error
      if (this.config.cognitiveLoadProtection) {
        return {
          message: 'This content is temporarily unavailable',
          resonance: entry.resonance,
          emotionalState: this.emotionalState,
        } as unknown as T;
      }

      throw new Error(CacheError.DECRYPTION_FAILED);
    }
  }

  private isEntryExpired(entry: CacheEntry): boolean {
    if (entry.ttl && Date.now() > entry.createdAt + entry.ttl) {
      return true;
    }

    // Age-based expiration
    const maxAge = this.config.maxAgeHours * 3600000;
    return Date.now() > entry.createdAt + maxAge;
  }

  private calculateSize(value: any): number {
    try {
      // Approximation
      return JSON.stringify(value).length;
    } catch {
      return 0;
    }
  }

  private calculateStoreSize(storeName: string): number {
    return Object.values(this.stores[storeName] || {}).reduce(
      (sum, entry) => sum + entry.size,
      0
    );
  }

  private startSync(): void {
    if (this.syncInterval) clearInterval(this.syncInterval);

    this.syncInterval = setInterval(() => {
      this.performMaintenance();
    }, this.config.syncInterval);
  }

  private async performMaintenance(): Promise<void> {
    // 1. Clean expired entries
    this.cleanExpiredEntries();

    // 2. Decay resonance for older items
    this.decayResonance();

    // 3. Sync resonance with Oracle if online
    if (navigator.onLine) {
      await this.syncResonance();
    }
  }

  private cleanExpiredEntries(): void {
    for (const [storeName, store] of Object.entries(this.stores)) {
      for (const [key, entry] of Object.entries(store)) {
        if (this.isEntryExpired(entry)) {
          this.remove(storeName, key);
        }
      }
    }
  }

  private decayResonance(): void {
    const now = Date.now();
    const decayPerMs = RESONANCE_DECAY_RATE / (24 * 3600000); // Per ms

    for (const store of Object.values(this.stores)) {
      for (const entry of Object.values(store)) {
        const ageMs = now - entry.createdAt;
        const decay = decayPerMs * ageMs;
        entry.resonance = Math.max(MIN_RESONANCE, entry.resonance - decay);
      }
    }
  }

  private async syncResonance(): Promise<void> {
    try {
      const soulprintId = await getSoulprint();
      if (!soulprintId) return;

      // Send resonance patterns to Oracle
      await (ResonanceCache as any).recordCachePatterns(
        soulprintId,
        this.getResonancePatterns()
      );
    } catch (error) {
      logCognitiveLoad('resonance_sync_failed', 1);
    }
  }

  private getResonancePatterns(): Record<string, number> {
    const patterns: Record<string, number> = {};

    for (const [storeName, store] of Object.entries(this.stores)) {
      for (const [key, entry] of Object.entries(store)) {
        patterns[`${storeName}:${key}`] = entry.resonance;
      }
    }

    return patterns;
  }

  private async tuneResonanceLevels(): Promise<void> {
    if (!this.emotionalState) return;

    for (const store of Object.values(this.stores)) {
      for (const entry of Object.values(store)) {
        // Adjust resonance based on current emotional state
        entry.resonance = Math.min(
          1,
          entry.resonance * this.calculateEmotionalFactor()
        );
      }
    }
  }

  private storeEntry<T>(
    storeName: string,
    key: string,
    entry: CacheEntry<T>
  ): void {
    // Initialize store if needed
    if (!this.stores[storeName]) {
      this.stores[storeName] = {};
    }

    // Update size tracking
    const existing = this.stores[storeName][key];
    if (existing) {
      this.currentSize -= existing.size;
    }
    this.currentSize += entry.size;

    // Store entry
    this.stores[storeName][key] = entry;
    this.persistStore(storeName);
  }

  private isStorageAvailable(): boolean {
    try {
      if (typeof localStorage !== 'undefined') {
        // Test write
        const testKey = `offlineCacheTest_${neurodiverseTime?.() ?? Date.now()}`;
        localStorage.setItem(testKey, 'test');
        localStorage.removeItem(testKey);
        return true;
      }
      return false;
    } catch (e) {
      return false;
    }
  }

  private isCognitiveOverloaded(): boolean {
    // In a real implementation, this would check actual cognitive load metrics
    return Math.random() > COGNITIVE_LOAD_THRESHOLD;
  }
}

// =====================
// ERROR HANDLING UTILITIES
// =====================
export function getFriendlyCacheError(error: Error | CacheError): string {
  const errorMsg = typeof error === 'string' ? error : error.message;

  switch (errorMsg) {
    case CacheError.STORE_FULL:
      return "Your offline storage is full. We've cleared some space.";
    case CacheError.RESONANCE_TOO_LOW:
      return "This content isn't emotionally resonant enough for offline saving right now.";
    case CacheError.ENCRYPTION_FAILED:
      return "We couldn't securely save this offline. Your privacy is protected.";
    case CacheError.DECRYPTION_FAILED:
      return "We couldn't securely load this offline content. Try again when online.";
    case CacheError.ENTRY_EXPIRED:
      return 'This offline content has expired to protect your cognitive load.';
    case CacheError.OFFLINE_UNAVAILABLE:
      return "Offline storage isn't available. Please check your device settings.";
    case CacheError.COGNITIVE_OVERLOAD:
      return "We're protecting your cognitive load by not saving this offline right now.";
    default:
      return 'Offline storage is experiencing turbulence. Our agents are working to restore harmony.';
  }
}

export default OfflineCache;

// =====================
// OFFLINE SYNC OPERATIONS (SIMULATED)
// =====================

// Local type for offline sync operations
type SyncOperation = {
  id: string;
  attempts: number;
  type: string;
  payload: any;
};

// Simulated offline cache operations
const pendingOperations: SyncOperation[] = [];

export const retryFailedSyncs = {
  async getPending(): Promise<SyncOperation[]> {
    return new Promise((resolve) => {
      setTimeout(() => resolve([...pendingOperations]), 100);
    });
  },

  async addOperation(
    operation: Omit<SyncOperation, 'id' | 'attempts'>
  ): Promise<string> {
    return new Promise((resolve) => {
      const id = `op_${Date.now()}`;
      pendingOperations.push({
        ...operation,
        id,
        attempts: 0,
      });
      resolve(id);
    });
  },

  async retryOperation(operation: SyncOperation): Promise<void> {
    return new Promise((resolve, reject) => {
      // Simulate network request
      setTimeout(() => {
        // Simulate 20% failure rate
        if (Math.random() < 0.2) {
          reject(new Error('Server unavailable'));
          return;
        }

        // Remove from pending on success
        const index = pendingOperations.findIndex(
          (op) => op.id === operation.id
        );
        if (index !== -1) {
          pendingOperations.splice(index, 1);
        }
        resolve();
      }, 300);
    });
  },
};

// =====================
// OFFLINE TRIP STORAGE (SIMULATED)
// =====================

// Local trip types for offline storage shim
type Trip = {
  id: string;
  status: string;
  emotionalContext?: Record<string, any>;
  [key: string]: any;
};

type TripDraft = {
  [key: string]: any;
};

// Simulated offline storage
let offlineTrips: Trip[] = [];

export const saveTripOffline = async (trip: TripDraft): Promise<void> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      offlineTrips.push({
        ...trip,
        id: `offline_${Date.now()}`,
        status: 'draft',
      } as Trip);
      resolve();
    }, 200);
  });
};

export const getOfflineTrips = async (): Promise<Trip[]> => {
  return new Promise((resolve) => {
    setTimeout(() => resolve([...offlineTrips]), 100);
  });
};

export const syncOfflineTrips = async (
  trip: Trip,
  emotionalContext: Record<string, any>
): Promise<Trip> => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      // Simulate 20% failure rate
      if (Math.random() < 0.2) {
        reject(new Error('Sync failed'));
        return;
      }

      // Transform to online trip
      const onlineTrip: Trip = {
        ...trip,
        id: `online_${Date.now()}`,
        status: 'synced',
        emotionalContext,
      };

      resolve(onlineTrip);
    }, 300);
  });
};

export const purgeSyncedTrips = async (trips: Trip[]): Promise<void> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      offlineTrips = offlineTrips.filter(
        (t) => !trips.some((st) => st.id === t.id)
      );
      resolve();
    }, 200);
  });
};
