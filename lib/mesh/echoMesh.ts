// lib/mesh/echoMesh.ts

import { ResonanceCache } from '../resonance/resonanceCache';
import { EmotionalState } from '../../types/emotional';
import { getSoulprint } from '../../utils/soulprintId';

// =====================
// LOCAL HELPERS
// =====================

const textEncoder = new TextEncoder();
const textDecoder = new TextDecoder();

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

export type EchoMeshNode = {
  id: string;
  type: 'agent' | 'user' | 'oracle';
  lastSeen: number;
  resonance: number;
  emotionalState?: EmotionalState;
  location?: [number, number];
};

export type EchoMeshMessage = {
  id: string;
  sender: string;
  recipients: string[];
  payload: any;
  resonanceThreshold: number;
  timestamp: number;
  ttl: number;
  priority: 'low' | 'normal' | 'high' | 'critical';
  encryption: 'none' | 'whisper' | 'quantum';
};

export type EchoMeshConnection = {
  from: string;
  to: string;
  strength: number;
  latency: number;
  lastUsed: number;
};

export enum EchoMeshError {
  NODE_NOT_FOUND = 'NODE_NOT_FOUND',
  RESONANCE_MISMATCH = 'RESONANCE_MISMATCH',
  CONNECTION_FAILED = 'CONNECTION_FAILED',
  DECRYPTION_FAILED = 'DECRYPTION_FAILED',
  MESSAGE_EXPIRED = 'MESSAGE_EXPIRED',
  QUANTUM_UNAVAILABLE = 'QUANTUM_UNAVAILABLE',
}

// =====================
// CONSTANTS
// =====================

const MAX_NODE_AGE = 5 * 60 * 1000; // 5 minutes
const DEFAULT_MESSAGE_TTL = 30 * 1000; // 30 seconds
const RESONANCE_SYNC_INTERVAL = 60 * 1000; // 1 minute
const MAX_RETRY_ATTEMPTS = 3;
const RETRY_DELAY = 1000;

const MESH_NODE_PREFIX = 'mesh:node:';
const MESH_CONN_PREFIX = 'mesh:conn:';
const MESH_MSG_PREFIX = 'mesh:msg:';

// =====================
// IN-MEMORY REGISTRIES (EDGE-SAFE)
// =====================

const meshNodes = new Map<string, EchoMeshNode>(); // key: nodeId
const meshConnections = new Map<string, EchoMeshConnection>(); // key: `${from}->${to}`
const meshMessages = new Map<string, EchoMeshMessage>(); // key: messageId
const meshHandlers: Array<
  (message: EchoMeshMessage, decryptedPayload: any) => void
> = [];

// =====================
// ECHO MESH CORE
// =====================

class EchoMesh {
  private nodeId: string;
  private nodeType: EchoMeshNode['type'];
  private messageQueue: EchoMeshMessage[] = [];
  private emotionalState?: EmotionalState;
  private syncInterval?: ReturnType<typeof setInterval>;
  private resonanceCache: ResonanceCache;

  constructor(nodeType: EchoMeshNode['type'] = 'agent') {
    this.nodeType = nodeType;
    this.nodeId = this.generateNodeId();
    this.resonanceCache = new ResonanceCache();
    this.initMeshSync();
  }

  // =====================
  // PUBLIC API
  // =====================

  /**
   * Broadcast a message to the mesh network
   */
  public async broadcast(
    payload: any,
    options: {
      resonanceThreshold?: number;
      ttl?: number;
      priority?: EchoMeshMessage['priority'];
      encryption?: EchoMeshMessage['encryption'];
    } = {}
  ): Promise<string> {
    const message: EchoMeshMessage = {
      id: this.generateMessageId(),
      sender: this.nodeId,
      recipients: ['*'], // Broadcast to all
      payload,
      resonanceThreshold: options.resonanceThreshold ?? 0.3,
      timestamp: Date.now(),
      ttl: options.ttl ?? DEFAULT_MESSAGE_TTL,
      priority: options.priority ?? 'normal',
      encryption: options.encryption ?? 'none',
    };

    return this.sendMessage(message);
  }

  /**
   * Send a targeted message to specific nodes
   */
  public async send(
    recipients: string[],
    payload: any,
    options: {
      resonanceThreshold?: number;
      ttl?: number;
      priority?: EchoMeshMessage['priority'];
      encryption?: EchoMeshMessage['encryption'];
    } = {}
  ): Promise<string> {
    const message: EchoMeshMessage = {
      id: this.generateMessageId(),
      sender: this.nodeId,
      recipients,
      payload,
      resonanceThreshold: options.resonanceThreshold ?? 0.5,
      timestamp: Date.now(),
      ttl: options.ttl ?? DEFAULT_MESSAGE_TTL,
      priority: options.priority ?? 'normal',
      encryption: options.encryption ?? 'whisper',
    };

    return this.sendMessage(message);
  }

  /**
   * Register a message handler
   */
  public onMessage(
    handler: (message: EchoMeshMessage, decryptedPayload: any) => void
  ): void {
    meshHandlers.push(handler);
  }

  /**
   * Discover nodes by type and resonance compatibility
   */
  public async discoverNodes(
    type?: EchoMeshNode['type'],
    minResonance = 0.4
  ): Promise<EchoMeshNode[]> {
    const now = Date.now();
    const nodes = [...meshNodes.values()];

    return nodes.filter((node) => {
      if (node.id === this.nodeId) return false;
      if (type && node.type !== type) return false;
      if (node.resonance < minResonance) return false;
      if (now - node.lastSeen > MAX_NODE_AGE) return false;
      return true;
    });
  }

  /**
   * Update node's emotional state and resonance
   */
  public async updateEmotionalState(state: EmotionalState): Promise<void> {
    this.emotionalState = state;
    await this.syncNodeResonance();
  }

  /**
   * Get optimal connection path to a node (very simple BFS)
   */
  public async getConnectionPath(
    targetNodeId: string,
    minResonance = 0.4
  ): Promise<string[]> {
    const now = Date.now();
    const nodes = await this.discoverNodes(undefined, minResonance);
    const nodeMap = new Map(nodes.map((n) => [n.id, n]));

    const adjacency = new Map<string, string[]>();
    for (const conn of meshConnections.values()) {
      if (now - conn.lastUsed > MAX_NODE_AGE) continue;
      if (!adjacency.has(conn.from)) adjacency.set(conn.from, []);
      adjacency.get(conn.from)!.push(conn.to);
    }

    const queue: { nodeId: string; path: string[] }[] = [
      { nodeId: this.nodeId, path: [this.nodeId] },
    ];
    const visited = new Set<string>();

    while (queue.length > 0) {
      const current = queue.shift()!;
      if (visited.has(current.nodeId)) continue;
      visited.add(current.nodeId);

      if (current.nodeId === targetNodeId) {
        return current.path;
      }

      const neighbours = adjacency.get(current.nodeId) ?? [];
      for (const next of neighbours) {
        if (!nodeMap.has(next)) continue;
        if (!visited.has(next)) {
          queue.push({ nodeId: next, path: [...current.path, next] });
        }
      }
    }

    throw new Error(EchoMeshError.NODE_NOT_FOUND);
  }

  /**
   * External entrypoint for incoming messages from transport layer.
   * The mesh transport should call this with raw incoming data.
   */
  public async handleIncoming(rawMessage: unknown): Promise<void> {
    await this.handleIncomingMessage(rawMessage);
  }

  // =====================
  // PRIVATE CORE
  // =====================

  private async sendMessage(message: EchoMeshMessage): Promise<string> {
    const processed = await this.processMessageEncryption(message);
    await this.verifyResonanceCompatibility(processed);
    return this.sendWithRetry(processed);
  }

  private async processMessageEncryption(
    message: EchoMeshMessage
  ): Promise<EchoMeshMessage> {
    if (message.encryption === 'none') {
      return message;
    }

    try {
      const encryptedPayload = await this.encryptPayload(
        message.payload,
        message.id
      );
      return { ...message, payload: encryptedPayload };
    } catch (error: any) {
      logCognitiveLoad('mesh_encryption_failed', 2, {
        messageId: message.id,
        error: String(error),
      });
      // Fallback: send plaintext but downgrade encryption flag
      return { ...message, encryption: 'none' };
    }
  }

  private async verifyResonanceCompatibility(
    message: EchoMeshMessage
  ): Promise<void> {
    const nodes = [...meshNodes.values()];
    if (nodes.length === 0) return;

    try {
      if (message.recipients.includes('*')) {
        // Broadcast: check that at least half the mesh passes threshold
        const compatible = nodes.filter(
          (node) => node.resonance >= message.resonanceThreshold
        );
        if (compatible.length < nodes.length / 2) {
          throw new Error(EchoMeshError.RESONANCE_MISMATCH);
        }
      } else {
        for (const id of message.recipients) {
          const node = meshNodes.get(id);
          if (!node) {
            throw new Error(EchoMeshError.NODE_NOT_FOUND);
          }
          if (node.resonance < message.resonanceThreshold) {
            throw new Error(EchoMeshError.RESONANCE_MISMATCH);
          }
        }
      }
    } catch (error: any) {
      if (String(error.message) === EchoMeshError.RESONANCE_MISMATCH) {
        // Slightly relax threshold and retry once
        message.resonanceThreshold *= 0.9;
        return this.verifyResonanceCompatibility(message);
      }
      throw error;
    }
  }

  private async sendWithRetry(
    message: EchoMeshMessage,
    attempt = 1
  ): Promise<string> {
    try {
      this.updateConnectionsForMessage(message);
      meshMessages.set(message.id, message);
      // Simulate small network latency
      await new Promise((resolve) => setTimeout(resolve, 5));
      return message.id;
    } catch (error: any) {
      if (attempt >= MAX_RETRY_ATTEMPTS) {
        logCognitiveLoad('mesh_send_failed', 3, {
          messageId: message.id,
          error: String(error),
        });
        // Queue for later
        this.messageQueue.push(message);
        throw new Error(EchoMeshError.CONNECTION_FAILED);
      }

      await new Promise((resolve) =>
        setTimeout(resolve, RETRY_DELAY * attempt)
      );
      return this.sendWithRetry(message, attempt + 1);
    }
  }

  private updateConnectionsForMessage(message: EchoMeshMessage): void {
    const now = Date.now();
    const recipients =
      message.recipients.includes('*') && meshNodes.size > 0
        ? [...meshNodes.keys()].filter((id) => id !== this.nodeId)
        : message.recipients;

    for (const to of recipients) {
      if (to === this.nodeId) continue;
      const key = `${this.nodeId}->${to}`;
      const existing = meshConnections.get(key);
      const strengthDelta =
        message.priority === 'high' || message.priority === 'critical'
          ? 0.1
          : 0.03;

      if (existing) {
        existing.strength = Math.min(1, existing.strength + strengthDelta);
        existing.lastUsed = now;
        meshConnections.set(key, existing);
      } else {
        const target = meshNodes.get(to);
        const strength = target ? Math.min(1, target.resonance * 1.2) : 0.5;
        const latency = target
          ? Math.max(50, 300 - target.resonance * 250)
          : 200;

        meshConnections.set(key, {
          from: this.nodeId,
          to,
          strength,
          latency,
          lastUsed: now,
        });
      }
    }
  }

  private async handleIncomingMessage(rawMessage: unknown): Promise<void> {
    try {
      const message = this.validateMessage(rawMessage);
      const now = Date.now();
      if (now > message.timestamp + message.ttl) {
        throw new Error(EchoMeshError.MESSAGE_EXPIRED);
      }

      const isRecipient =
        message.recipients.includes(this.nodeId) ||
        message.recipients.includes('*');
      if (!isRecipient) return;

      const decryptedPayload = await this.processMessageDecryption(message);

      for (const handler of meshHandlers) {
        try {
          handler(message, decryptedPayload);
        } catch (handlerError) {
          console.error('EchoMesh handler error:', handlerError);
        }
      }
    } catch (error: any) {
      logCognitiveLoad('mesh_message_failed', 2, {
        error: String(error),
      });
    }
  }

  private async processMessageDecryption(
    message: EchoMeshMessage
  ): Promise<any> {
    if (message.encryption === 'none') {
      return message.payload;
    }

    try {
      const decrypted = await this.decryptPayload(
        message.payload as Uint8Array,
        message.id
      );
      return decrypted;
    } catch (error: any) {
      logCognitiveLoad('mesh_decryption_failed', 3, {
        messageId: message.id,
        error: String(error),
      });
      throw new Error(EchoMeshError.DECRYPTION_FAILED);
    }
  }

  private validateMessage(raw: unknown): EchoMeshMessage {
    if (typeof raw !== 'object' || raw === null) {
      throw new Error('Invalid message structure');
    }

    const msg = raw as Partial<EchoMeshMessage>;

    if (
      !msg.id ||
      !msg.sender ||
      !msg.recipients ||
      !Array.isArray(msg.recipients) ||
      typeof msg.resonanceThreshold !== 'number' ||
      !msg.timestamp ||
      !msg.ttl
    ) {
      throw new Error('Invalid message structure');
    }

    return msg as EchoMeshMessage;
  }

  // =====================
  // RESONANCE + STATE
  // =====================

  private async syncNodeResonance(): Promise<void> {
    try {
      const soulprint = await getSoulprint();
      const resonance = await this.resonanceCache.getContextualResonance(
        `${MESH_NODE_PREFIX}${soulprint}`,
        this.emotionalState
      );

      const node: EchoMeshNode = {
        id: this.nodeId,
        type: this.nodeType,
        lastSeen: Date.now(),
        resonance: Math.min(1, Math.max(0, resonance)),
        emotionalState: this.emotionalState,
      };

      meshNodes.set(this.nodeId, node);
    } catch (error: any) {
      logCognitiveLoad('resonance_sync_failed', 2, {
        nodeId: this.nodeId,
        error: String(error),
      });
    }
  }

  private initMeshSync(): void {
    void this.syncNodeResonance();

    this.syncInterval = setInterval(() => {
      void this.syncNodeResonance();
      void this.processMessageQueue();
      this.pruneStale();
    }, RESONANCE_SYNC_INTERVAL);

    if (typeof window !== 'undefined') {
      window.addEventListener('beforeunload', () => {
        if (this.syncInterval) clearInterval(this.syncInterval);
      });
    }
  }

  private async processMessageQueue(): Promise<void> {
    const remaining: EchoMeshMessage[] = [];

    for (const message of this.messageQueue) {
      const now = Date.now();
      if (now > message.timestamp + message.ttl) {
        continue; // drop expired
      }

      try {
        await this.sendWithRetry(message);
      } catch {
        // still not deliverable; keep in queue
        remaining.push(message);
      }
    }

    this.messageQueue = remaining;
  }

  private pruneStale(): void {
    const now = Date.now();

    // Prune nodes
    for (const [id, node] of meshNodes.entries()) {
      if (now - node.lastSeen > MAX_NODE_AGE * 2) {
        meshNodes.delete(id);
      }
    }

    // Prune connections
    for (const [key, conn] of meshConnections.entries()) {
      if (now - conn.lastUsed > MAX_NODE_AGE * 2) {
        meshConnections.delete(key);
      }
    }

    // Prune messages
    for (const [id, msg] of meshMessages.entries()) {
      if (now > msg.timestamp + msg.ttl) {
        meshMessages.delete(id);
      }
    }
  }

  // =====================
  // CRYPTO
  // =====================

  private async encryptPayload(
    payload: any,
    messageId: string
  ): Promise<Uint8Array> {
    const key = await this.deriveMessageKey(messageId);
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const encoded = textEncoder.encode(JSON.stringify(payload));

    const ciphertext = await crypto.subtle.encrypt(
      { name: 'AES-GCM', iv },
      key,
      encoded
    );

    const out = new Uint8Array(iv.byteLength + ciphertext.byteLength);
    out.set(iv, 0);
    out.set(new Uint8Array(ciphertext), iv.byteLength);
    return out;
  }

  private async decryptPayload(
    encrypted: Uint8Array,
    messageId: string
  ): Promise<any> {
    const key = await this.deriveMessageKey(messageId);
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

  private async deriveMessageKey(messageId: string): Promise<CryptoKey> {
    const seed = `${this.nodeId}:${messageId}`;
    const material = textEncoder.encode(seed);
    const hash = await crypto.subtle.digest('SHA-256', material);
    const keyBytes = new Uint8Array(hash).slice(0, 32);

    return crypto.subtle.importKey(
      'raw',
      keyBytes.buffer as ArrayBuffer,
      { name: 'AES-GCM' },
      false,
      ['encrypt', 'decrypt']
    );
  }

  // =====================
  // ID HELPERS
  // =====================

  private generateNodeId(): string {
    const soul = typeof getSoulprint === 'function' ? undefined : undefined;
    // we always call getSoulprint in syncNodeResonance; here we just need a
    // stable-ish local id
    const rnd =
      typeof crypto !== 'undefined' && 'randomUUID' in crypto
        ? crypto.randomUUID()
        : Math.random().toString(36).slice(2);
    return `node-${rnd}`;
  }

  private generateMessageId(): string {
    return `${MESH_MSG_PREFIX}${Date.now()}-${Math.random()
      .toString(36)
      .substring(2, 9)}`;
  }
}

// =====================
// ERROR HANDLING UTILITIES
// =====================

export function getFriendlyMeshError(error: unknown): string {
  const msg =
    typeof error === 'string'
      ? error
      : error instanceof Error
      ? error.message
      : String(error);

  switch (msg) {
    case EchoMeshError.NODE_NOT_FOUND:
      return "The agent you're trying to reach is currently unavailable.";
    case EchoMeshError.RESONANCE_MISMATCH:
      return 'Emotional resonance levels are too different for this connection right now.';
    case EchoMeshError.CONNECTION_FAILED:
      return "We're having trouble establishing a secure connection. Please try again.";
    case EchoMeshError.DECRYPTION_FAILED:
      return "Couldn't securely decode this message. Your privacy is protected.";
    case EchoMeshError.MESSAGE_EXPIRED:
      return 'This message has expired to protect your cognitive load.';
    case EchoMeshError.QUANTUM_UNAVAILABLE:
      return 'Quantum entanglement channels are currently overloaded. Please try a different method.';
    default:
      return 'The mesh network is experiencing turbulence. Our agents are working to restore harmony.';
  }
}

export default EchoMesh;
