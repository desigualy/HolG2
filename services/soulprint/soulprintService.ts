// services/soulprint/soulprintService.ts

import { WhisperProtocol } from '@/lib/security/whisperProtocol';
import { SoulprintCrypto } from '@/lib/security/soulprintCrypto';
import { EventEmitter } from 'events';
import { v5 as uuidv5 } from 'uuid';

const SOULPRINT_NAMESPACE = 'holidaygo2-soulprint';
const RECOVERY_CODE_LENGTH = 12;
const MAX_HISTORY_ENTRIES = 1000;
const SOULPRINT_STORAGE_KEY = 'holidaygo_soulprint_v2';

/**
 * Local structural types – decoupled from '@/types/*'.
 */

export type ResonanceLevel =
  | 'calm'
  | 'engaged'
  | 'stressed'
  | 'overwhelmed'
  | (string & {});

export interface EmotionalState {
  resonanceLevel: ResonanceLevel;
  cognitiveLoad: number; // 0–1
}

export interface SoulprintHistoryEntry {
  timestamp: string;
  resonanceLevel: ResonanceLevel;
  cognitiveLoad: number;
  emotionalVector: number[]; // [valence, arousal, dominance]
}

export interface CognitivePatternEntry {
  timestamp: string;
  averageLoad: number;
  volatility: number;
  peakLoad: number;
}

export interface StressTrigger {
  start: string;
  end: string;
  duration: number; // minutes
  intensity: number;
  triggerType: string;
}

export interface ResonanceProfile {
  soulprintId: string;
  baseline: ResonanceLevel;
  stressTriggers: StressTrigger[];
  cognitivePatterns: CognitivePatternEntry[];
  recoveryScore: number; // 0–1
  quantumSignature: string;
  lastUpdated: string;
}

export interface Soulprint {
  id: string;
  createdAt: string;
  lastUpdated: string;
  emotionalBaseline: ResonanceLevel;
  quantumSignature: string;
  resonanceHistory: SoulprintHistoryEntry[];
  cognitivePatterns: CognitivePatternEntry[];
  encryptedData: string;

  // Extra/legacy fields – tolerated for compatibility
  recoveryCount?: number;
  emotionalSignature?: string;
  continuityMarkers?: unknown[];
  journeyFragments?: unknown[];
}

/**
 * Minimal in-file resonance cache – avoids depending on broken typings.
 */
interface LocalResonanceCache {
  get: (key: string) => unknown;
  set: (key: string, value: unknown) => void;
}

class SimpleResonanceCache implements LocalResonanceCache {
  private static instance: SimpleResonanceCache | null = null;
  private store = new Map<string, unknown>();

  public static getInstance(): SimpleResonanceCache {
    if (!this.instance) this.instance = new SimpleResonanceCache();
    return this.instance;
  }

  get(key: string): unknown {
    return this.store.get(key);
  }

  set(key: string, value: unknown): void {
    this.store.set(key, value);
  }
}

/**
 * Local EmotionalStateService – event-driven emotional state source
 * for Soulprint. Can be wired into UI / other services by calling
 * `updateState`.
 */
class EmotionalStateService extends EventEmitter {
  private static instance: EmotionalStateService | null = null;

  private currentState: EmotionalState = {
    resonanceLevel: 'calm',
    cognitiveLoad: 0,
  };

  private constructor() {
    super();
  }

  public static getInstance(): EmotionalStateService {
    if (!this.instance) {
      this.instance = new EmotionalStateService();
    }
    return this.instance;
  }

  public async initialize(): Promise<void> {
    // Hook to external sources here later if needed.
    return;
  }

  public getState(): EmotionalState {
    return this.currentState;
  }

  public updateState(next: EmotionalState): void {
    this.currentState = next;
    this.emit('stateChange', next);
  }
}

/**
 * Minimal quantum entanglement shim – enough to be useful without
 * relying on '@/lib/quantum/quantumEntanglement' typings.
 */
class QuantumEntanglement extends EventEmitter {
  async connect(): Promise<void> {
    // In a real build this would open a channel; here we just behave gracefully.
    return;
  }

  async generateEntropy(): Promise<string> {
    return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  }

  async createSignature(soulprintId: string): Promise<string> {
    return `QSIG-${soulprintId}-${Date.now()}`;
  }

  async storeSoulprint(id: string, payload: string): Promise<void> {
    void id;
    void payload;
  }

  async verifySignature(
    id: string,
    signature: string
  ): Promise<{ valid: boolean; storedHash: string }> {
    const valid = typeof signature === 'string' && signature.startsWith('QSIG-');
    return {
      valid,
      storedHash: `HASH-${id}`,
    };
  }

  async createEntanglementChannel(
    soulprintId: string,
    sourceDeviceId: string,
    targetDeviceId: string
  ): Promise<{ id: string }> {
    return {
      id: `channel-${soulprintId}-${sourceDeviceId}-${targetDeviceId}`,
    };
  }

  async sendThroughChannel(channelId: string, data: unknown): Promise<void> {
    void channelId;
    void data;
  }
}

/**
 * Soulprint service
 */
export class SoulprintService extends EventEmitter {
  private static instance: SoulprintService;

  private emotionalService: EmotionalStateService;
  private quantum: QuantumEntanglement;
  private cache: LocalResonanceCache;
  private isInitialized = false;
  private recoveryCodes = new Map<string, string>();

  private constructor() {
    super();
    this.emotionalService = EmotionalStateService.getInstance();
    this.quantum = new QuantumEntanglement();
    this.cache = SimpleResonanceCache.getInstance();
  }

  public static getInstance(): SoulprintService {
    if (!SoulprintService.instance) {
      SoulprintService.instance = new SoulprintService();
    }
    return SoulprintService.instance;
  }

  public async initialize(): Promise<void> {
    if (this.isInitialized) return;

    await this.emotionalService.initialize();
    await this.quantum.connect();

    // Listen for emotional state changes and update soulprint
    this.emotionalService.on(
      'stateChange',
      (state: EmotionalState) => void this.updateSoulprint(state)
    );

    this.isInitialized = true;
  }

  /**
   * Allow external code to push emotional state into the system.
   */
  public updateEmotionalState(state: EmotionalState): void {
    this.emotionalService.updateState(state);
  }

  /**
   * Create new soulprint and bind it to current session.
   */
  public async createSoulprint(): Promise<Soulprint> {
    const quantumSeed = await this.quantum.generateEntropy();
    const id = uuidv5(quantumSeed, SOULPRINT_NAMESPACE);

    const now = new Date().toISOString();

    const soulprint: Soulprint = {
      id,
      createdAt: now,
      lastUpdated: now,
      resonanceHistory: [],
      emotionalBaseline: 'calm',
      cognitivePatterns: [],
      quantumSignature: '',
      encryptedData: '',
    };

    const recoveryCode = this.generateRecoveryCode();
    this.recoveryCodes.set(id, recoveryCode);

    await this.saveSoulprint(soulprint);

    if (typeof window !== 'undefined') {
      sessionStorage.setItem('currentSoulprintId', id);
    }

    return soulprint;
  }

  public async getSoulprint(id: string): Promise<Soulprint> {
    const cacheKey = `soulprint-${id}`;
    const encrypted = this.cache.get(cacheKey);

    if (!encrypted || typeof encrypted !== 'string') {
      // Try storage recovery
      const recovered = await recoverSoulprintState(id);
      await this.saveSoulprint(recovered);
      return recovered;
    }

    return this.decryptSoulprint(encrypted);
  }

  public async updateSoulprint(state: EmotionalState): Promise<void> {
    const soulprintId = this.getCurrentSoulprintId();
    if (!soulprintId) return;

    const soulprint = await this.getSoulprint(soulprintId);

    const historyEntry: SoulprintHistoryEntry = {
      timestamp: new Date().toISOString(),
      resonanceLevel: state.resonanceLevel,
      cognitiveLoad: state.cognitiveLoad,
      emotionalVector: this.calculateEmotionalVector(state),
    };

    soulprint.resonanceHistory.push(historyEntry);

    if (soulprint.resonanceHistory.length > MAX_HISTORY_ENTRIES) {
      soulprint.resonanceHistory.shift();
    }

    soulprint.emotionalBaseline = this.calculateBaseline(soulprint);

    this.updateCognitivePatterns(soulprint);

    soulprint.quantumSignature = await this.quantum.createSignature(
      soulprint.id
    );

    await this.saveSoulprint(soulprint);
    this.emit('soulprintUpdated', soulprint);
  }

  public async transferSoulprint(
    sourceDeviceId: string,
    targetDeviceId: string
  ): Promise<void> {
    const soulprintId = this.getCurrentSoulprintId();
    if (!soulprintId) throw new Error('No active soulprint');

    const channel = await this.quantum.createEntanglementChannel(
      soulprintId,
      sourceDeviceId,
      targetDeviceId
    );

    const soulprint = await this.getSoulprint(soulprintId);
    const resonanceProfile = this.createResonanceProfile(soulprint);

    const transferPackage = {
      soulprintId,
      quantumSignature: soulprint.quantumSignature,
      resonanceProfile,
      encryptedData: soulprint.encryptedData,
    };

    await this.quantum.sendThroughChannel(channel.id, transferPackage);
  }

  public async recoverSoulprintByCode(
    recoveryCode: string
  ): Promise<Soulprint> {
    for (const [id, code] of this.recoveryCodes.entries()) {
      if (code === recoveryCode) {
        return this.getSoulprint(id);
      }
    }
    throw new Error('Invalid recovery code');
  }

  public getResonanceProfile(): ResonanceProfile {
    const soulprintId = this.getCurrentSoulprintId();
    if (!soulprintId) throw new Error('No active soulprint');

    const cacheKey = `resonance-profile-${soulprintId}`;
    const profile = this.cache.get(cacheKey);

    if (!profile) {
      throw new Error('Resonance profile not generated');
    }

    return profile as ResonanceProfile;
  }

  // --- Internal helpers -----------------------------------------------------

  private async saveSoulprint(soulprint: Soulprint): Promise<void> {
    soulprint.lastUpdated = new Date().toISOString();

    const encrypted = await this.encryptSoulprint(soulprint);
    const cacheKey = `soulprint-${soulprint.id}`;

    this.cache.set(cacheKey, encrypted);

    const profile = this.createResonanceProfile(soulprint);
    this.cache.set(`resonance-profile-${soulprint.id}`, profile);

    await this.quantum.storeSoulprint(soulprint.id, encrypted);

    // Also persist to browser storage when available
    preserveSoulprintState(soulprint);
  }

  private async encryptSoulprint(soulprint: Soulprint): Promise<string> {
    const sensitiveData = {
      resonanceHistory: soulprint.resonanceHistory,
      cognitivePatterns: soulprint.cognitivePatterns,
    };

    const cryptoImpl: any = SoulprintCrypto as any;

    let encryptedData: string;

    if (cryptoImpl && typeof cryptoImpl.encrypt === 'function') {
      encryptedData = cryptoImpl.encrypt(
        JSON.stringify(sensitiveData),
        process.env.SOULPRINT_ENCRYPTION_KEY!
      );
    } else {
      // Fallback – not real crypto, but at least obfuscated
      const raw = JSON.stringify(sensitiveData);
      if (typeof btoa === 'function') {
        encryptedData = btoa(raw);
      } else {
        encryptedData = Buffer.from(raw, 'utf8').toString('base64');
      }
    }

    return JSON.stringify({
      id: soulprint.id,
      createdAt: soulprint.createdAt,
      lastUpdated: soulprint.lastUpdated,
      emotionalBaseline: soulprint.emotionalBaseline,
      quantumSignature: soulprint.quantumSignature,
      encryptedData,
    });
  }

  private decryptSoulprint(encrypted: string): Soulprint {
    const parsed = JSON.parse(encrypted);

    const cryptoImpl: any = SoulprintCrypto as any;

    let decoded: string;

    if (cryptoImpl && typeof cryptoImpl.decrypt === 'function') {
      decoded = cryptoImpl.decrypt(
        parsed.encryptedData,
        process.env.SOULPRINT_ENCRYPTION_KEY!
      );
    } else {
      if (typeof atob === 'function') {
        decoded = atob(parsed.encryptedData);
      } else {
        decoded = Buffer.from(parsed.encryptedData, 'base64').toString('utf8');
      }
    }

    const sensitiveData = JSON.parse(decoded) as {
      resonanceHistory: SoulprintHistoryEntry[];
      cognitivePatterns: CognitivePatternEntry[];
    };

    const soulprint: Soulprint = {
      id: parsed.id,
      createdAt: parsed.createdAt,
      lastUpdated: parsed.lastUpdated,
      emotionalBaseline: parsed.emotionalBaseline,
      quantumSignature: parsed.quantumSignature,
      resonanceHistory: sensitiveData.resonanceHistory || [],
      cognitivePatterns: sensitiveData.cognitivePatterns || [],
      encryptedData: parsed.encryptedData,
    };

    return soulprint;
  }

  private calculateEmotionalVector(state: EmotionalState): number[] {
    const vectorMap: Record<ResonanceLevel, number[]> = {
      calm: [0.2, 0.1, 0.8],
      engaged: [0.7, 0.6, 0.7],
      stressed: [-0.5, 0.8, 0.4],
      overwhelmed: [-0.8, 0.9, 0.2],
    };

    const baseVector = vectorMap[state.resonanceLevel] || [0, 0, 0];
    return baseVector.map((v) => v * (1 - state.cognitiveLoad * 0.3));
  }

  private calculateBaseline(soulprint: Soulprint): ResonanceLevel {
    const history = soulprint.resonanceHistory;
    if (history.length === 0) return 'calm';

    const levelCounts: Record<ResonanceLevel, number> = {
      calm: 0,
      engaged: 0,
      stressed: 0,
      overwhelmed: 0,
    };

    history.forEach((entry) => {
      if (levelCounts[entry.resonanceLevel] !== undefined) {
        levelCounts[entry.resonanceLevel] += 1;
      }
    });

    const [baseline] = (Object.entries(levelCounts) as [ResonanceLevel, number][])
      .reduce((a, b) => (a[1] > b[1] ? a : b));

    return baseline;
  }

  private updateCognitivePatterns(soulprint: Soulprint): void {
    const recent = soulprint.resonanceHistory
      .slice(-10)
      .map((e) => e.cognitiveLoad);

    if (recent.length === 0) return;

    const averageLoad =
      recent.reduce((sum, v) => sum + v, 0) / recent.length;

    const variance =
      recent
        .map((v) => Math.pow(v - averageLoad, 2))
        .reduce((sum, v) => sum + v, 0) / recent.length;

    const volatility = Math.sqrt(variance);

    const pattern: CognitivePatternEntry = {
      timestamp: new Date().toISOString(),
      averageLoad,
      volatility,
      peakLoad: Math.max(...recent),
    };

    soulprint.cognitivePatterns.push(pattern);

    if (soulprint.cognitivePatterns.length > 100) {
      soulprint.cognitivePatterns.shift();
    }
  }

  private createResonanceProfile(soulprint: Soulprint): ResonanceProfile {
    const recentHistory = soulprint.resonanceHistory.slice(-100);

    const baseline = this.calculateBaseline(soulprint);
    const recoveryScore = this.calculateRecoveryScore(soulprint);

    const stressEntries = recentHistory.filter(
      (e) =>
        e.resonanceLevel === 'stressed' ||
        e.resonanceLevel === 'overwhelmed'
    );

    const stressTriggers = this.identifyStressTriggers(stressEntries);

    return {
      soulprintId: soulprint.id,
      baseline,
      stressTriggers,
      cognitivePatterns: [...soulprint.cognitivePatterns],
      recoveryScore,
      quantumSignature: soulprint.quantumSignature,
      lastUpdated: new Date().toISOString(),
    };
  }

  private identifyStressTriggers(
    entries: SoulprintHistoryEntry[]
  ): StressTrigger[] {
    if (entries.length === 0) return [];

    const sorted = [...entries].sort(
      (a, b) =>
        new Date(a.timestamp).getTime() -
        new Date(b.timestamp).getTime()
    );

    const groups: SoulprintHistoryEntry[][] = [];
    let currentGroup: SoulprintHistoryEntry[] = [];

    for (const entry of sorted) {
      if (currentGroup.length === 0) {
        currentGroup.push(entry);
        continue;
      }

      const lastTime = new Date(
        currentGroup[currentGroup.length - 1].timestamp
      ).getTime();
      const currentTime = new Date(entry.timestamp).getTime();

      if (currentTime - lastTime < 300_000) {
        // < 5 minutes
        currentGroup.push(entry);
      } else {
        groups.push([...currentGroup]);
        currentGroup = [entry];
      }
    }

    if (currentGroup.length > 0) groups.push(currentGroup);

    return groups.map((group) => {
      const start = new Date(group[0].timestamp);
      const end = new Date(group[group.length - 1].timestamp);
      const duration =
        (end.getTime() - start.getTime()) / 60000;

      const avgLoad =
        group.reduce((sum, e) => sum + e.cognitiveLoad, 0) /
        group.length;

      return {
        start: start.toISOString(),
        end: end.toISOString(),
        duration,
        intensity: avgLoad,
        triggerType: 'unknown',
      };
    });
  }

  private calculateRecoveryScore(soulprint: Soulprint): number {
    const history = soulprint.resonanceHistory;
    if (history.length < 2) return 1.0;

    const recoveryEvents: SoulprintHistoryEntry[] = [];

    for (let i = 1; i < history.length; i++) {
      const prev = history[i - 1];
      const curr = history[i];

      const wasStressed =
        prev.resonanceLevel === 'stressed' ||
        prev.resonanceLevel === 'overwhelmed';
      const nowCalm =
        curr.resonanceLevel === 'calm' ||
        curr.resonanceLevel === 'engaged';

      if (wasStressed && nowCalm) {
        recoveryEvents.push(curr);
      }
    }

    if (recoveryEvents.length === 0) return 1.0;

    const recoveryTimes: number[] = [];

    for (const e of recoveryEvents) {
      const idx = history.findIndex(
        (entry) => entry.timestamp === e.timestamp
      );
      if (idx <= 0) continue;

      const stressStart = new Date(
        history[idx - 1].timestamp
      ).getTime();
      const eventTime = new Date(e.timestamp).getTime();

      recoveryTimes.push((eventTime - stressStart) / 60000);
    }

    if (recoveryTimes.length === 0) return 1.0;

    const avgRecovery =
      recoveryTimes.reduce((sum, t) => sum + t, 0) /
      recoveryTimes.length;

    return Math.max(0, 1 - avgRecovery / 60); // normalized to 1h
  }

  private generateRecoveryCode(): string {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let raw = '';

    for (let i = 0; i < RECOVERY_CODE_LENGTH; i++) {
      raw += chars.charAt(Math.floor(Math.random() * chars.length));
    }

    return raw.match(/.{1,4}/g)!.join('-');
  }

  private getCurrentSoulprintId(): string | null {
    if (typeof window === 'undefined') return null;
    return sessionStorage.getItem('currentSoulprintId');
  }
}

// Export singleton instance for convenience
export const soulprintService = SoulprintService.getInstance();

/**
 * Recovers soulprint state from browser storage / API / fallback.
 */
export const recoverSoulprintState = async (
  id: string
): Promise<Soulprint> => {
  try {
    if (typeof window !== 'undefined') {
      const localData = localStorage.getItem(SOULPRINT_STORAGE_KEY);
      if (localData) {
        const parsed = JSON.parse(localData) as Soulprint;
        if (parsed.id === id) return parsed;
      }

      const sessionData = sessionStorage.getItem('session_soulprint');
      if (sessionData) {
        const parsed = JSON.parse(sessionData) as Soulprint;
        if (parsed.id === id) return parsed;
      }
    }

    // API fallback
    const response = await fetch(`/api/soulprint/recover/${id}`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
    });

    if (response.ok) {
      const remoteData = (await response.json()) as Soulprint;
      preserveSoulprintState(remoteData);
      return remoteData;
    }

    return generateNewSoulprint(id);
  } catch (error) {
    console.error('Soulprint recovery failed', error);
    return generateNewSoulprint(id);
  }
};

/**
 * Generates a new soulprint structure for recovery paths.
 */
const generateNewSoulprint = (id: string): Soulprint => {
  const now = new Date().toISOString();

  return {
    id,
    createdAt: now,
    lastUpdated: now,
    emotionalBaseline: 'calm',
    quantumSignature: '',
    resonanceHistory: [],
    cognitivePatterns: [],
    encryptedData: '',
    recoveryCount: 0,
    emotionalSignature: 'calm',
    continuityMarkers: [],
    journeyFragments: [],
  };
};

/**
 * Preserves soulprint state across local storage, session, and API.
 */
export const preserveSoulprintState = (soulprint: Soulprint): void => {
  try {
    if (typeof window !== 'undefined') {
      localStorage.setItem(
        SOULPRINT_STORAGE_KEY,
        JSON.stringify(soulprint)
      );
      sessionStorage.setItem(
        'session_soulprint',
        JSON.stringify(soulprint)
      );

      if (navigator && typeof navigator.sendBeacon === 'function') {
        navigator.sendBeacon(
          '/api/soulprint/preserve',
          JSON.stringify(soulprint)
        );
      }
    }
  } catch (error) {
    console.error('Failed to preserve soulprint state', error);
  }
};
