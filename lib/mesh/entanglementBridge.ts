// lib/mesh/entanglementBridge.ts

import { ResonanceCache } from '../resonance/resonanceCache';
import { EmotionalState } from '../../types/emotional';

// =====================
// LOCAL HELPERS
// =====================

type EncryptionMode = 'quantum' | 'hybrid' | 'whisper';
type Priority = 'low' | 'normal' | 'high' | 'critical';

const textEncoder = new TextEncoder();
const textDecoder = new TextDecoder();

/**
 * Very lightweight cognitive-load logger so we don't depend on
 * utils/cognitiveLoadMetrics (which is React-hook land).
 */
function logCognitiveLoad(
  event: string,
  severity: number,
  context?: Record<string, unknown>
): void {
  if (typeof console !== 'undefined') {
    console.warn('[CognitiveLoad]', { event, severity, context });
  }
}

// =====================
// TYPES & INTERFACES
// =====================

export type EntangledPair = {
  id: string;
  particleA: string;
  particleB: string;
  resonance: number;
  createdAt: number;
  lastUsed: number;
  stability: number; // 0-1 scale
};

export type EntangledMessage = {
  id: string;
  sender: string;
  recipient: string;
  payload: any;
  encryption: EncryptionMode | 'none';
  resonanceRequired: number;
  timestamp: number;
  ttl: number;
  priority: Priority;
  emotionalSignature?: EmotionalState;
};

export type EntanglementBridgeConfig = {
  maxPairs: number;
  pairTTL: number;
  resonanceThreshold: number;
  stabilityDecayRate: number;
  quantumTimeout: number;
};

export enum EntanglementError {
  PAIR_NOT_FOUND = 'PAIR_NOT_FOUND',
  RESONANCE_MISMATCH = 'RESONANCE_MISMATCH',
  STABILITY_TOO_LOW = 'STABILITY_TOO_LOW',
  DECRYPTION_FAILED = 'DECRYPTION_FAILED',
  QUANTUM_UNAVAILABLE = 'QUANTUM_UNAVAILABLE',
  TIMEOUT = 'TIMEOUT',
  INVALID_PAYLOAD = 'INVALID_PAYLOAD',
}

// =====================
// CONSTANTS
// =====================

const DEFAULT_CONFIG: EntanglementBridgeConfig = {
  maxPairs: 5,
  pairTTL: 30 * 60 * 1000, // 30 minutes
  resonanceThreshold: 0.6,
  stabilityDecayRate: 0.01, // 1% per minute
  quantumTimeout: 5000, // 5 seconds
};

const MAX_RETRY_ATTEMPTS = 2;
const RETRY_DELAY = 1000;
const STABILITY_THRESHOLD = 0.4;

// Simple in-memory particle share store (single-process simulation)
const sharedParticles = new Map<string, string>(); // key: `${targetNodeId}::${sourceNodeId}`

// =====================
// ENTANGLEMENT BRIDGE
// =====================

class EntanglementBridge {
  private config: EntanglementBridgeConfig;
  private entangledPairs: EntangledPair[] = [];
  private emotionalState?: EmotionalState;
  private maintenanceInterval?: ReturnType<typeof setInterval>;
  private nodeId: string;
  private resonanceCache: ResonanceCache;

  constructor(config: Partial<EntanglementBridgeConfig> = {}) {
    this.config = { ...DEFAULT_CONFIG, ...config };
    this.nodeId = this.generateNodeId();
    this.resonanceCache = new ResonanceCache();
    this.initMaintenance();
  }

  // =====================
  // PUBLIC API
  // =====================

  /**
   * Establish entangled pairs with target nodes
   */
  public async entangleWith(
    targetNodeIds: string[],
    resonanceThreshold = this.config.resonanceThreshold
  ): Promise<void> {
    const currentResonance = await this.getCurrentResonance();

    for (const targetNodeId of targetNodeIds) {
      if (this.hasPairWith(targetNodeId)) continue;

      try {
        const targetResonance = await this.getNodeResonance(targetNodeId);
        const diff = Math.abs(currentResonance - targetResonance);

        // Require reasonably close resonance
        if (diff > 1 - resonanceThreshold) {
          throw new Error(EntanglementError.RESONANCE_MISMATCH);
        }

        const newPair = await this.createEntangledPair(targetNodeId);
        this.entangledPairs.push(newPair);

        // Respect maxPairs: drop the stalest pair
        if (this.entangledPairs.length > this.config.maxPairs) {
          this.entangledPairs.sort((a, b) => a.lastUsed - b.lastUsed);
          this.entangledPairs.shift();
        }
      } catch (error: any) {
        logCognitiveLoad('entanglement_failed', 2, {
          target: targetNodeId,
          error: String(error),
        });
      }
    }
  }

  /**
   * Send a message "via entanglement".
   * NOTE: This layer prepares + encrypts the message; actual network transport
   * is expected to be handled by the mesh layer on top.
   */
  public async send(
    targetNodeId: string,
    payload: any,
    options: {
      encryption?: EncryptionMode | 'none';
      ttl?: number;
      priority?: Priority;
    } = {}
  ): Promise<string> {
    if (!this.validatePayload(payload)) {
      throw new Error(EntanglementError.INVALID_PAYLOAD);
    }

    const pair = this.getPairFor(targetNodeId);
    if (!pair) {
      throw new Error(EntanglementError.PAIR_NOT_FOUND);
    }

    if (pair.stability < STABILITY_THRESHOLD) {
      throw new Error(EntanglementError.STABILITY_TOO_LOW);
    }

    const message: EntangledMessage = {
      id: this.generateMessageId(),
      sender: this.nodeId,
      recipient: targetNodeId,
      payload,
      encryption: options.encryption ?? 'hybrid',
      resonanceRequired: this.config.resonanceThreshold,
      timestamp: Date.now(),
      ttl: options.ttl ?? 30 * 1000,
      priority: options.priority ?? 'normal',
      emotionalSignature: this.emotionalState,
    };

    pair.lastUsed = Date.now();
    pair.stability = Math.min(1, pair.stability + 0.05);

    return this.sendWithRetry(message, pair);
  }

  /**
   * Register a message handler.
   *
   * NOTE: At this layer we don't have a real network feed; this is intended
   * to be called from whatever receives messages from the mesh and then
   * hands them off to `processIncomingMessage`.
   */
  public onMessage(
    handler: (message: EntangledMessage, decryptedPayload: any) => void
  ): void {
    // Placeholder for future integration; kept for API compatibility.
    // The actual bridging from mesh -> this.processIncomingMessage(handler)
    // is expected to be wired in the mesh / transport layer.
    logCognitiveLoad('entanglement_onMessage_registered', 1, {
      nodeId: this.nodeId,
    });
    // No-op for now; handler will be used by higher layer when it calls
    // processIncomingMessage(message, handler).
  }

  /**
   * Expose a helper for upper layers to feed received messages through.
   * This is the real "receive and decrypt" path.
   */
  public async processIncomingMessage(
    message: EntangledMessage,
    handler: (message: EntangledMessage, payload: any) => void
  ): Promise<void> {
    // Expiry check
    if (Date.now() > message.timestamp + message.ttl) {
      throw new Error(EntanglementError.TIMEOUT);
    }

    const pair = this.entangledPairs.find((p) =>
      p.particleB.startsWith(`${message.sender}::`)
    );
    if (!pair) {
      throw new Error(EntanglementError.PAIR_NOT_FOUND);
    }

    let decryptedPayload: any;

    try {
      if (
        message.encryption === 'quantum' ||
        message.encryption === 'whisper' ||
        message.encryption === 'hybrid'
      ) {
        decryptedPayload = await this.decryptPayload(pair, message.payload);
      } else {
        decryptedPayload = message.payload;
      }
    } catch (error: any) {
      logCognitiveLoad('entanglement_decrypt_failed', 3, {
        nodeId: this.nodeId,
        error: String(error),
      });
      throw new Error(EntanglementError.DECRYPTION_FAILED);
    }

    pair.lastUsed = Date.now();
    pair.stability = Math.min(1, pair.stability + 0.03);

    handler(message, decryptedPayload);
  }

  /**
   * Get current entanglement status snapshot
   */
  public getEntanglementStatus() {
    const now = Date.now();
    return this.entangledPairs.map((pair) => ({
      id: pair.id,
      target: pair.particleB.split('::')[0],
      stability: Math.round(pair.stability * 100),
      resonance: Math.round(pair.resonance * 100),
      age: now - pair.createdAt,
      lastUsed: now - pair.lastUsed,
    }));
  }

  /**
   * Update emotional state for resonance tuning
   */
  public async updateEmotionalState(state: EmotionalState): Promise<void> {
    this.emotionalState = state;
    await this.tuneEntanglementResonance();
  }

  // =====================
  // PRIVATE METHODS
  // =====================

  private async createEntangledPair(targetNodeId: string): Promise<EntangledPair> {
    try {
      // "Quantum" generation is simulated but deterministic enough
      const particleA = `qA-${Math.random().toString(36).substring(2, 10)}`;
      const particleB = `qB-${Math.random().toString(36).substring(2, 10)}`;

      await this.shareParticle(targetNodeId, particleB);

      const resonance = await this.calculatePairResonance(targetNodeId);

      return {
        id: this.generatePairId(targetNodeId),
        particleA,
        particleB: `${targetNodeId}::${particleB}`,
        resonance,
        createdAt: Date.now(),
        lastUsed: Date.now(),
        stability: 0.8,
      };
    } catch (error: any) {
      logCognitiveLoad('entangled_pair_simulation', 2, {
        target: targetNodeId,
        error: String(error),
      });

      // Fallback: pure simulated pair
      return {
        id: `sim-${Date.now()}-${targetNodeId}`,
        particleA: `simA-${Math.random().toString(36).substring(2, 10)}`,
        particleB: `${targetNodeId}::simB-${Math.random()
          .toString(36)
          .substring(2, 10)}`,
        resonance: 0.7,
        createdAt: Date.now(),
        lastUsed: Date.now(),
        stability: 0.6,
      };
    }
  }

  private async sendWithRetry(
    message: EntangledMessage,
    pair: EntangledPair,
    attempt = 1
  ): Promise<string> {
    try {
      const processedMessage = await this.processMessageEncryption(message, pair);

      // At this layer, we don't have the actual mesh transport.
      // You'd plug `processedMessage` into your EchoMesh / transport runtime.
      logCognitiveLoad('entanglement_send', 1, {
        nodeId: this.nodeId,
        recipient: processedMessage.recipient,
        encryption: processedMessage.encryption,
        attempt,
      });

      // Simulate network latency + success
      await new Promise((resolve) =>
        setTimeout(resolve, Math.min(this.config.quantumTimeout, 50))
      );

      return message.id;
    } catch (error: any) {
      if (attempt >= MAX_RETRY_ATTEMPTS) {
        await this.fallbackToClassical(message);
        return message.id;
      }

      pair.stability = Math.max(0, pair.stability - 0.1 * attempt);

      await new Promise((resolve) =>
        setTimeout(resolve, RETRY_DELAY * attempt)
      );
      return this.sendWithRetry(message, pair, attempt + 1);
    }
  }

  private async processMessageEncryption(
    message: EntangledMessage,
    pair: EntangledPair
  ): Promise<EntangledMessage> {
    if (
      message.encryption === 'quantum' ||
      message.encryption === 'whisper' ||
      message.encryption === 'hybrid'
    ) {
      const encryptedPayload = await this.encryptPayload(pair, message.payload);
      return {
        ...message,
        payload: encryptedPayload,
      };
    }

    // 'none' - no encryption
    return message;
  }

  private async encryptPayload(
    pair: EntangledPair,
    payload: any
  ): Promise<Uint8Array> {
    const key = await this.deriveAesKeyFromPair(pair);
    const iv = crypto.getRandomValues(new Uint8Array(12));

    const plaintext = textEncoder.encode(JSON.stringify(payload));
    const ciphertext = await crypto.subtle.encrypt(
      { name: 'AES-GCM', iv },
      key,
      plaintext
    );

    const out = new Uint8Array(iv.byteLength + ciphertext.byteLength);
    out.set(iv, 0);
    out.set(new Uint8Array(ciphertext), iv.byteLength);
    return out;
  }

  private async decryptPayload(
    pair: EntangledPair,
    encrypted: Uint8Array
  ): Promise<any> {
    const key = await this.deriveAesKeyFromPair(pair);

    const iv = encrypted.slice(0, 12);
    const ciphertext = encrypted.slice(12);

    const plaintext = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv },
      key,
      ciphertext
    );

    const decoded = textDecoder.decode(plaintext);
    return JSON.parse(decoded);
  }

  private async deriveAesKeyFromPair(
    pair: EntangledPair
  ): Promise<CryptoKey> {
    const material = textEncoder.encode(pair.id);
    const digest = await crypto.subtle.digest('SHA-256', material);
    const keyBytes = new Uint8Array(digest).slice(0, 32);

    return crypto.subtle.importKey(
      'raw',
      keyBytes.buffer as ArrayBuffer,
      { name: 'AES-GCM' },
      false,
      ['encrypt', 'decrypt']
    );
  }

  private async fallbackToClassical(message: EntangledMessage): Promise<void> {
    logCognitiveLoad('quantum_fallback', 2, {
      target: message.recipient,
      messageId: message.id,
    });

    // Real implementation would hand off to a non-quantum channel.
    if (typeof console !== 'undefined') {
      console.warn(
        `Falling back to classical comms for message ${message.id} -> ${message.recipient}`
      );
    }
  }

  private async shareParticle(
    targetNodeId: string,
    particle: string
  ): Promise<void> {
    const key = `entanglement_share_${targetNodeId}_${this.nodeId}`;
    sharedParticles.set(key, particle);
  }

  private async calculatePairResonance(targetNodeId: string): Promise<number> {
    try {
      const [resA, resB] = await Promise.all([
        this.getCurrentResonance(),
        this.getNodeResonance(targetNodeId),
      ]);

      return 1 - Math.abs(resA - resB);
    } catch {
      return 0.7;
    }
  }

  private async tuneEntanglementResonance(): Promise<void> {
    const currentResonance = await this.getCurrentResonance();

    for (const pair of this.entangledPairs) {
      try {
        const targetId = pair.particleB.split('::')[0];
        const targetResonance = await this.getNodeResonance(targetId);

        pair.resonance = 1 - Math.abs(currentResonance - targetResonance);

        if (pair.resonance > this.config.resonanceThreshold) {
          pair.stability = Math.min(1, pair.stability + 0.02);
        } else {
          pair.stability = Math.max(0, pair.stability - 0.05);
        }
      } catch (error: any) {
        logCognitiveLoad('entanglement_tune_failed', 2, {
          nodeId: this.nodeId,
          error: String(error),
        });
        pair.stability = Math.max(0, pair.stability - 0.1);
      }
    }
  }

  private initMaintenance(): void {
    this.maintenanceInterval = setInterval(() => {
      this.performMaintenance();
    }, 60 * 1000);
  }

  private performMaintenance(): void {
    const now = Date.now();

    for (const pair of this.entangledPairs) {
      const minutesActive = (now - pair.createdAt) / (60 * 1000);
      pair.stability = Math.max(
        0,
        pair.stability - minutesActive * this.config.stabilityDecayRate
      );
    }

    this.entangledPairs = this.entangledPairs.filter(
      (pair) =>
        pair.stability > 0.2 && now - pair.lastUsed < this.config.pairTTL
    );

    void this.tuneEntanglementResonance();
  }

  private hasPairWith(targetNodeId: string): boolean {
    return this.entangledPairs.some((pair) =>
      pair.particleB.startsWith(`${targetNodeId}::`)
    );
  }

  private getPairFor(targetNodeId: string): EntangledPair | undefined {
    return this.entangledPairs.find((pair) =>
      pair.particleB.startsWith(`${targetNodeId}::`)
    );
  }

  private async getCurrentResonance(): Promise<number> {
    try {
      const resonance = await this.resonanceCache.getContextualResonance(
        `mesh:node:${this.nodeId}`,
        this.emotionalState
      );
      return Math.min(1, Math.max(0, resonance));
    } catch {
      return 0.5;
    }
  }

  private async getNodeResonance(nodeId: string): Promise<number> {
    try {
      const resonance = await this.resonanceCache.getContextualResonance(
        `mesh:node:${nodeId}`,
        this.emotionalState
      );
      return Math.min(1, Math.max(0, resonance));
    } catch {
      // Reasonable deterministic fallback: hash nodeId into [0,1)
      const codeA = nodeId.charCodeAt(0) || 50;
      const codeB = nodeId.charCodeAt(1) || 75;
      return parseFloat(`0.${codeA}${codeB}`); // e.g. 0.6575
    }
  }

  private generateNodeId(): string {
    if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
      return `node-${crypto.randomUUID()}`;
    }
    return `node-${Math.random().toString(36).slice(2)}`;
  }

  private generatePairId(targetNodeId: string): string {
    return `pair-${this.nodeId.slice(-4)}-${targetNodeId.slice(
      -4
    )}-${Date.now().toString(36).slice(-4)}`;
  }

  private generateMessageId(): string {
    return `msg-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`;
  }

  private validatePayload(payload: any): boolean {
    const size = JSON.stringify(payload).length;
    if (size > 1024 * 10) {
      return false;
    }

    if (typeof payload === 'object' && payload && 'byteLength' in payload) {
      return false;
    }

    return true;
  }
}

// =====================
// ERROR HANDLING UTILITIES
// =====================

export function getFriendlyEntanglementError(
  error: unknown
): string {
  const asString =
    typeof error === 'string'
      ? error
      : error instanceof Error
      ? error.message
      : String(error);

  switch (asString) {
    case EntanglementError.PAIR_NOT_FOUND:
      return 'The quantum connection has dissolved. Please re-establish entanglement.';
    case EntanglementError.RESONANCE_MISMATCH:
      return "Our emotional frequencies are too different for quantum entanglement right now.";
    case EntanglementError.STABILITY_TOO_LOW:
      return 'The quantum channel is too unstable for secure communication.';
    case EntanglementError.DECRYPTION_FAILED:
      return "Couldn't decode the quantum message while protecting your privacy.";
    case EntanglementError.QUANTUM_UNAVAILABLE:
      return 'Quantum resources are currently entangled elsewhere. Please try again.';
    case EntanglementError.TIMEOUT:
      return 'The quantum message expired to protect your cognitive load.';
    case EntanglementError.INVALID_PAYLOAD:
      return "This message type isn't compatible with quantum channels.";
    default:
      return 'Quantum entanglement is experiencing interference. Our particles are realigning.';
  }
}

export default EntanglementBridge;
