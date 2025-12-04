// lib/mesh/keyDistribution.ts

import QuantumInterface from '../quantum/qpuManager';
import { ResonanceCache } from '../resonance/resonanceCache';
import { EmotionalState } from '../../types/emotional';

// =====================
// LOCAL HELPERS
// =====================

type KeyType = 'symmetric' | 'asymmetric' | 'quantum';

function concatBytes(...arrays: Uint8Array[]): Uint8Array {
  const total = arrays.reduce((sum, a) => sum + a.byteLength, 0);
  const out = new Uint8Array(total);
  let offset = 0;
  for (const a of arrays) {
    out.set(a, offset);
    offset += a.byteLength;
  }
  return out;
}

const textEncoder = new TextEncoder();

function logCognitiveLoad(
  event: string,
  severity: number,
  context?: Record<string, unknown>
): void {
  // Lightweight logger – avoids depending on utils/cognitiveLoadMetrics
  // while still giving you some observability.
  if (typeof console !== 'undefined') {
    console.warn('[CognitiveLoad]', { event, severity, context });
  }
}

// =====================
// TYPES & INTERFACES
// =====================

export type DistributedKey = {
  id: string;
  key: Uint8Array;
  keyType: KeyType;
  resonanceLevel: number;
  createdAt: number;
  expiresAt: number;
  rotationCount: number;
  stability: number; // 0-1 scale
  emotionalSignature?: EmotionalState;
  publicKey?: Uint8Array;
};

export type KeyDistributionRequest = {
  recipientNodeId: string;
  keyType: KeyType;
  resonanceThreshold?: number;
  keySize?: number; // bits
  ttl?: number;
  emotionalContext?: EmotionalState;
};

export type KeyRotationConfig = {
  rotationInterval: number;
  resonanceShiftThreshold: number;
  maxKeyAge: number;
  minStability: number;
  quantumFallback: boolean;
};

export enum KeyDistributionError {
  RESONANCE_MISMATCH = 'RESONANCE_MISMATCH',
  KEY_GENERATION_FAILED = 'KEY_GENERATION_FAILED',
  KEY_ROTATION_FAILED = 'KEY_ROTATION_FAILED',
  QUANTUM_UNAVAILABLE = 'QUANTUM_UNAVAILABLE',
  DECRYPTION_FAILED = 'DECRYPTION_FAILED',
  ENCRYPTION_FAILED = 'ENCRYPTION_FAILED',
  INVALID_KEY = 'INVALID_KEY',
  KEY_EXPIRED = 'KEY_EXPIRED',
  STABILITY_TOO_LOW = 'STABILITY_TOO_LOW',
}

// =====================
// CONSTANTS
// =====================

const DEFAULT_CONFIG: KeyRotationConfig = {
  rotationInterval: 24 * 60 * 60 * 1000, // 24 hours
  resonanceShiftThreshold: 0.15,
  maxKeyAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  minStability: 0.5,
  quantumFallback: true,
};

const RESONANCE_KEY_DERIVATION_SALT = 'pantheon-resonance-salt';
const KEY_CACHE_PREFIX = 'kd_key_';
const MAX_KEY_SIZE = 4096; // bits
const MIN_RESONANCE_THRESHOLD = 0.3;

// In-memory key store (edge-safe)
// (We don't rely on utils/cache to avoid Node/DOM clashes)
const keyStore = new Map<string, DistributedKey>();

// =====================
// KEY DISTRIBUTION SERVICE
// =====================

class KeyDistributionService {
  private quantumInterface: QuantumInterface;
  private config: KeyRotationConfig;
  private nodeId: string;
  private keyRotationIntervals: Map<string, ReturnType<typeof setInterval>> =
    new Map();
  private emotionalState?: EmotionalState;
  private resonanceCache: ResonanceCache;

  constructor(config: Partial<KeyRotationConfig> = {}) {
    this.config = { ...DEFAULT_CONFIG, ...config };
    this.quantumInterface = new QuantumInterface();
    this.nodeId = this.generateNodeId();
    this.resonanceCache = new ResonanceCache();
  }

  // =====================
  // PUBLIC API
  // =====================

  /**
   * Request a new key from the distribution service
   */
  public async requestKey(
    request: KeyDistributionRequest
  ): Promise<DistributedKey> {
    this.validateKeyRequest(request);

    try {
      // Check resonance compatibility
      const resonanceMatch = await this.checkResonanceCompatibility(
        request.recipientNodeId,
        request.resonanceThreshold ?? MIN_RESONANCE_THRESHOLD
      );

      if (!resonanceMatch) {
        throw new Error(KeyDistributionError.RESONANCE_MISMATCH);
      }

      // Generate key based on type
      let key: DistributedKey;
      switch (request.keyType) {
        case 'quantum':
          key = await this.generateQuantumKey(request);
          break;
        case 'asymmetric':
          key = await this.generateAsymmetricKey(request);
          break;
        case 'symmetric':
        default:
          key = await this.generateSymmetricKey(request);
          break;
      }

      // Store key and start rotation monitor
      this.storeKey(key);
      this.monitorKeyForRotation(key.id, request.recipientNodeId);

      return key;
    } catch (error) {
      // Fallback to classical symmetric key if quantum/asymmetric fail
      if (this.config.quantumFallback) {
        logCognitiveLoad('key_request_fallback', 2, { error: String(error) });
        const fallbackKey = await this.generateSymmetricKey({
          ...request,
          keyType: 'symmetric',
        });
        this.storeKey(fallbackKey);
        this.monitorKeyForRotation(fallbackKey.id, request.recipientNodeId);
        return fallbackKey;
      }
      throw error;
    }
  }

  /**
   * Retrieve a distributed key by ID
   */
  public getKey(keyId: string): DistributedKey | null {
    const key = keyStore.get(`${KEY_CACHE_PREFIX}${keyId}`) || null;
    if (!key) return null;
    if (key.expiresAt < Date.now()) {
      // Auto-expire
      keyStore.delete(`${KEY_CACHE_PREFIX}${keyId}`);
      return null;
    }
    return key;
  }

  /**
   * Rotate a key before expiration
   */
  public async rotateKey(
    keyId: string,
    recipientNodeId: string
  ): Promise<DistributedKey> {
    const existingKey = this.getKey(keyId);
    if (!existingKey) {
      throw new Error(KeyDistributionError.INVALID_KEY);
    }

    // Create new key based on existing type
    const newKey = await this.requestKey({
      recipientNodeId,
      keyType: existingKey.keyType,
      resonanceThreshold: existingKey.resonanceLevel,
      keySize: existingKey.key.byteLength * 8,
      emotionalContext: existingKey.emotionalSignature,
    });

    // Mark old key for graceful expiration
    this.markKeyForExpiration(keyId);

    return newKey;
  }

  /**
   * Encrypt data using a distributed key
   */
  public async encryptWithKey(
    keyId: string,
    data: Uint8Array
  ): Promise<Uint8Array> {
    const key = this.getKey(keyId);
    if (!key) {
      throw new Error(KeyDistributionError.INVALID_KEY);
    }

    if (key.expiresAt < Date.now()) {
      throw new Error(KeyDistributionError.KEY_EXPIRED);
    }

    try {
      switch (key.keyType) {
        case 'quantum':
        case 'symmetric':
        case 'asymmetric':
        default:
          // All paths currently use AES-GCM via QuantumInterface (edge-safe)
          return await this.symmetricEncrypt(key.key, data);
      }
    } catch (error) {
      logCognitiveLoad('encryption_failed', 3, {
        keyId,
        error: String(error),
      });
      throw new Error(KeyDistributionError.ENCRYPTION_FAILED);
    }
  }

  /**
   * Decrypt data using a distributed key
   */
  public async decryptWithKey(
    keyId: string,
    encryptedData: Uint8Array
  ): Promise<Uint8Array> {
    const key = this.getKey(keyId);
    if (!key) {
      throw new Error(KeyDistributionError.INVALID_KEY);
    }

    if (key.expiresAt < Date.now()) {
      throw new Error(KeyDistributionError.KEY_EXPIRED);
    }

    try {
      switch (key.keyType) {
        case 'quantum':
        case 'symmetric':
        case 'asymmetric':
        default:
          return await this.symmetricDecrypt(key.key, encryptedData);
      }
    } catch (error) {
      logCognitiveLoad('decryption_failed', 3, {
        keyId,
        error: String(error),
      });
      throw new Error(KeyDistributionError.DECRYPTION_FAILED);
    }
  }

  /**
   * Update emotional state for resonance-based key derivation
   */
  public async updateEmotionalState(state: EmotionalState): Promise<void> {
    this.emotionalState = state;
    await this.adjustKeyStability();
  }

  // =====================
  // PRIVATE METHODS
  // =====================

  private generateNodeId(): string {
    const rnd =
      (typeof crypto !== 'undefined' && 'randomUUID' in crypto)
        ? crypto.randomUUID()
        : Math.random().toString(36).slice(2);
    return `node-${rnd}`;
  }

  private generateKeyId(recipientNodeId: string): string {
    const rnd =
      (typeof crypto !== 'undefined' && 'randomUUID' in crypto)
        ? crypto.randomUUID()
        : Math.random().toString(36).slice(2);
    return `key-${this.nodeId}-${recipientNodeId}-${rnd}`;
  }

  private validateKeyRequest(request: KeyDistributionRequest): void {
    if (!request.recipientNodeId) {
      throw new Error('Recipient node ID is required');
    }

    if (request.keySize && request.keySize > MAX_KEY_SIZE) {
      throw new Error(`Key size exceeds maximum of ${MAX_KEY_SIZE} bits`);
    }

    if (
      request.resonanceThreshold != null &&
      request.resonanceThreshold < MIN_RESONANCE_THRESHOLD
    ) {
      throw new Error(
        `Resonance threshold too low (min ${MIN_RESONANCE_THRESHOLD})`
      );
    }
  }

  private generateKeyMaterial(bits: number): Uint8Array {
    const bytes = Math.ceil(bits / 8);
    const key = new Uint8Array(bytes);
    crypto.getRandomValues(key);
    return key;
  }

  private async generateSymmetricKey(
    request: KeyDistributionRequest
  ): Promise<DistributedKey> {
    try {
      const keySize = request.keySize || 256;
      const baseKey = this.generateKeyMaterial(keySize);
      const resonanceKey = await this.deriveResonanceKey(request);

      const combined = concatBytes(
        baseKey,
        resonanceKey,
        textEncoder.encode(RESONANCE_KEY_DERIVATION_SALT)
      );

      const derived = await this.hkdfDerive(combined, keySize);

      return this.createKeyObject(derived, 'symmetric', request);
    } catch (error) {
      logCognitiveLoad('symmetric_key_fallback', 2, {
        error: String(error),
      });
      const keySize = request.keySize || 256;
      const material = this.generateKeyMaterial(keySize);
      return this.createKeyObject(material, 'symmetric', request);
    }
  }

  private async generateAsymmetricKey(
    request: KeyDistributionRequest
  ): Promise<DistributedKey> {
    // NOTE:
    // Instead of the old latticeCrypto + Buffer + Node hkdf combo,
    // we use WebCrypto RSA-OAEP and store the private key material
    // as a derived symmetric key for edge safety.
    try {
      const keySize = request.keySize || 2048;

      const alg: RsaHashedKeyGenParams = {
        name: 'RSA-OAEP',
        modulusLength: keySize,
        publicExponent: new Uint8Array([0x01, 0x00, 0x01]),
        hash: 'SHA-256',
      };

      const keyPair = await crypto.subtle.generateKey(alg, true, [
        'encrypt',
        'decrypt',
      ]);

      const rawPublic = new Uint8Array(
        await crypto.subtle.exportKey('spki', keyPair.publicKey)
      );
      const rawPrivate = new Uint8Array(
        await crypto.subtle.exportKey('pkcs8', keyPair.privateKey)
      );

      // Reduce private key to a symmetric key blob via HKDF, so we
      // can reuse the existing AES-GCM pipeline.
      const derived = await this.hkdfDerive(rawPrivate, 256);

      const distributed = this.createKeyObject(
        derived,
        'asymmetric',
        request
      );
      distributed.publicKey = rawPublic;

      return distributed;
    } catch (error) {
      logCognitiveLoad('asymmetric_key_failed', 3, { error: String(error) });
      throw new Error(KeyDistributionError.KEY_GENERATION_FAILED);
    }
  }

  private async generateQuantumKey(
    request: KeyDistributionRequest
  ): Promise<DistributedKey> {
    if (!this.quantumInterface.isAvailable()) {
      throw new Error(KeyDistributionError.QUANTUM_UNAVAILABLE);
    }

    try {
      const quantumKey = await this.quantumInterface.generateQuantumKey();
      // quantumKey.key is Uint8Array (see qpuManager)
      return this.createKeyObject(quantumKey.key, 'quantum', request);
    } catch (error) {
      logCognitiveLoad('quantum_key_fallback', 3, { error: String(error) });
      throw new Error(KeyDistributionError.KEY_GENERATION_FAILED);
    }
  }

  private async deriveResonanceKey(
    request: KeyDistributionRequest
  ): Promise<Uint8Array> {
    const recipientResonance = await this.getNodeResonance(
      request.recipientNodeId
    );
    const senderResonance = await this.getNodeResonance(this.nodeId);

    const emotionalFactor = this.calculateEmotionalFactor(
      request.emotionalContext
    );
    const resonanceValue =
      ((recipientResonance + senderResonance) / 2) * emotionalFactor;

    const secret = textEncoder.encode(resonanceValue.toFixed(6));
    const salt = textEncoder.encode(RESONANCE_KEY_DERIVATION_SALT);
    const info = textEncoder.encode('resonance-key-context');

    // HKDF(secret, salt, info) -> 256 bits
    const baseKey = await crypto.subtle.importKey(
      'raw',
      secret.buffer as ArrayBuffer,
      'HKDF',
      false,
      ['deriveBits']
    );

    const bits = await crypto.subtle.deriveBits(
      {
        name: 'HKDF',
        hash: 'SHA-512',
        salt,
        info,
      },
      baseKey,
      256
    );

    return new Uint8Array(bits);
  }

  private async hkdfDerive(
    input: Uint8Array,
    bits: number
  ): Promise<Uint8Array> {
    const salt = textEncoder.encode(RESONANCE_KEY_DERIVATION_SALT);
    const info = textEncoder.encode('key-material-derivation');

    const baseKey = await crypto.subtle.importKey(
      'raw',
      input.buffer as ArrayBuffer,
      'HKDF',
      false,
      ['deriveBits']
    );

    const derivedBits = await crypto.subtle.deriveBits(
      {
        name: 'HKDF',
        hash: 'SHA-512',
        salt,
        info,
      },
      baseKey,
      bits
    );

    return new Uint8Array(derivedBits);
  }

  private calculateEmotionalFactor(
    emotionalContext?: EmotionalState
  ): number {
    if (!emotionalContext || !this.emotionalState) return 1.0;

    const factors = ['calm', 'happy', 'energetic', 'focus'] as const;
    let totalDiff = 0;

    for (const factor of factors) {
      const a = emotionalContext[factor] ?? 0.5;
      const b = this.emotionalState[factor] ?? 0.5;
      totalDiff += Math.abs(a - b);
    }

    // Higher similarity => factor closer to 1.3; more mismatch => closer to 0.7
    return 1.3 - (totalDiff / factors.length) * 0.6;
  }

  private createKeyObject(
    key: Uint8Array,
    keyType: KeyType,
    request: KeyDistributionRequest
  ): DistributedKey {
    const ttl = request.ttl || this.config.rotationInterval;
    const now = Date.now();

    const distributedKey: DistributedKey = {
      id: this.generateKeyId(request.recipientNodeId),
      key,
      keyType,
      resonanceLevel: request.resonanceThreshold ?? MIN_RESONANCE_THRESHOLD,
      createdAt: now,
      expiresAt: now + ttl,
      rotationCount: 0,
      stability: 0.8,
      emotionalSignature: request.emotionalContext,
    };

    return distributedKey;
  }

  private storeKey(key: DistributedKey): void {
    keyStore.set(`${KEY_CACHE_PREFIX}${key.id}`, key);
  }

  private monitorKeyForRotation(
    keyId: string,
    recipientNodeId: string
  ): void {
    this.clearKeyRotationMonitor(keyId);

    const interval = setInterval(async () => {
      try {
        const key = this.getKey(keyId);
        if (!key) {
          this.clearKeyRotationMonitor(keyId);
          return;
        }

        if (this.needsRotation(key)) {
          await this.rotateKey(keyId, recipientNodeId);
        }
      } catch (error) {
        logCognitiveLoad('key_rotation_failed', 2, {
          keyId,
          error: String(error),
        });
      }
    }, this.config.rotationInterval / 2);

    this.keyRotationIntervals.set(keyId, interval);
  }

  private clearKeyRotationMonitor(keyId: string): void {
    const existing = this.keyRotationIntervals.get(keyId);
    if (existing) {
      clearInterval(existing);
      this.keyRotationIntervals.delete(keyId);
    }
  }

  private needsRotation(key: DistributedKey): boolean {
    if (key.expiresAt < Date.now()) return true;
    if (key.stability < this.config.minStability) return true;
    if (this.hasExceededMaxAge(key)) return true;
    // Resonance shift is checked lazily in adjustKeyStability
    return false;
  }

  private hasExceededMaxAge(key: DistributedKey): boolean {
    return key.createdAt + this.config.maxKeyAge < Date.now();
  }

  private async adjustKeyStability(): Promise<void> {
    // Re-evaluate keys based on current node resonance
    const currentResonance = await this.getNodeResonance(this.nodeId);

    for (const [cacheKey, key] of keyStore.entries()) {
      if (!cacheKey.startsWith(KEY_CACHE_PREFIX)) continue;

      const shift = Math.abs(currentResonance - key.resonanceLevel);
      if (shift >= this.config.resonanceShiftThreshold) {
        key.stability = Math.max(0, key.stability - shift * 0.5);
        keyStore.set(cacheKey, key);
      }
    }
  }

  private markKeyForExpiration(keyId: string): void {
    const cacheKey = `${KEY_CACHE_PREFIX}${keyId}`;
    const key = keyStore.get(cacheKey);
    if (!key) return;

    const gracePeriodMs = 5 * 60 * 1000; // 5 minutes
    key.expiresAt = Math.min(key.expiresAt, Date.now() + gracePeriodMs);
    keyStore.set(cacheKey, key);
    this.clearKeyRotationMonitor(keyId);
  }

  private async getNodeResonance(nodeId: string): Promise<number> {
    try {
      const resonance = await this.resonanceCache.getContextualResonance(
        `mesh:node:${nodeId}`,
        this.emotionalState
      );
      // Clamp to [0,1] just in case
      return Math.min(1, Math.max(0, resonance));
    } catch {
      return 0.5;
    }
  }

  private async checkResonanceCompatibility(
    recipientNodeId: string,
    threshold: number
  ): Promise<boolean> {
    const senderRes = await this.getNodeResonance(this.nodeId);
    const recipientRes = await this.getNodeResonance(recipientNodeId);
    const diff = Math.abs(senderRes - recipientRes);
    return diff <= threshold;
  }

  private async symmetricEncrypt(
    key: Uint8Array,
    data: Uint8Array
  ): Promise<Uint8Array> {
    return this.quantumInterface.encryptWithKey(key, data);
  }

  private async symmetricDecrypt(
    key: Uint8Array,
    encryptedData: Uint8Array
  ): Promise<Uint8Array> {
    return this.quantumInterface.decryptWithKey(key, encryptedData);
  }
}

export default KeyDistributionService;
