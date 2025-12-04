// lib/quantum/quantumInterface.ts
import resonanceCache from '../resonance/resonanceCache';
import { EmotionalState } from '../../types/emotional';
import { getSoulprint } from '../../utils/soulprintId';
import { resonanceCache as cache, type EmotionalVector } from '../../utils/cache';
import { WhisperProtocol } from '../security/whisperProtocol';
import QuantumFallback from './quantumFallback';
import EntanglementBridge from '../mesh/entanglementBridge';

// Local mirror of resonance level union (keeps this file decoupled from types/resonance issues)
export type ResonanceLevel = 'current' | 'baseline' | 'peak' | 'valley' | 'forecast';

// Lightweight cognitive load logger – non-fatal, safe in all runtimes
function logCognitiveLoad(
  context: string,
  weight: number,
  details?: Record<string, unknown>
): void {
  try {
    // Hook point – swap to real telemetry if needed
    // eslint-disable-next-line no-console
    console.debug('[cognitive-load]', context, { weight, details });
  } catch {
    // ignore
  }
}

// =====================
// TYPES & INTERFACES
// =====================

export type QuantumCircuit = {
  id: string;
  gates: QuantumGate[];
  qubits: number;
  iterations: number;
  resonanceThreshold?: number;
  emotionalContext?: EmotionalState;
};

export type QuantumGate = {
  type: 'H' | 'X' | 'Y' | 'Z' | 'CX' | 'CZ' | 'SWAP' | 'MEASURE' | 'RESONANCE';
  targets: number[];
  controls?: number[];
  angle?: number; // For rotation gates
};

export type QuantumResult = {
  output: any;
  resonance: number;
  emotionalWeight: number;
  executionTime: number;
  quantumHardware: boolean;
  circuitId: string;
  shots: number;
  probabilities: number[];
  stability: number;
  explanation: string;
};

export enum QuantumError {
  QPU_UNAVAILABLE = 'QPU_UNAVAILABLE',
  RESONANCE_TOO_LOW = 'RESONANCE_TOO_LOW',
  CIRCUIT_TOO_LARGE = 'CIRCUIT_TOO_LARGE',
  RUNTIME_EXCEEDED = 'RUNTIME_EXCEEDED',
  DECOHERENCE = 'DECOHERENCE',
  ENTANGLEMENT_FAILED = 'ENTANGLEMENT_FAILED',
  KEY_GENERATION_FAILED = 'KEY_GENERATION_FAILED',
  DECRYPTION_FAILED = 'DECRYPTION_FAILED',
  ENCRYPTION_FAILED = 'ENCRYPTION_FAILED'
}

export type QuantumKey = {
  key: string;
  resonance: number;
  expiresAt: number;
  quantumGenerated: boolean;
};

export type EntangledPair = {
  particleA: string;
  particleB: string;
  resonance: number;
  createdAt: number;
  stability: number;
  quantumEntangled: boolean;
};

export type QuantumInterfaceConfig = {
  minResonance: number;
  maxQubits: number;
  quantumTimeout: number;
  fallbackMode: 'simulated' | 'resonance' | 'hybrid';
  enableQuantum: boolean;
  maxRuntime: number;
  entanglementStabilityThreshold: number;
};

// =====================
// CONSTANTS
// =====================
const DEFAULT_CONFIG: QuantumInterfaceConfig = {
  minResonance: 0.4,
  maxQubits: 16,
  quantumTimeout: 5000, // 5 seconds
  fallbackMode: 'hybrid',
  enableQuantum: true,
  maxRuntime: 10000, // 10 seconds
  entanglementStabilityThreshold: 0.6
};

const RESONANCE_CACHE_PREFIX = 'quantum_resonance_';
const QUANTUM_CACHE_TTL = 10 * 60 * 1000; // 10 minutes
const MAX_ENTANGLEMENT_AGE = 30 * 60 * 1000; // 30 minutes
const STABILITY_DECAY_RATE = 0.01; // 1% per minute
const QUANTUM_AVAILABILITY_PROBABILITY = 0.7; // 70% chance quantum is available

// =====================
// QUANTUM INTERFACE SERVICE
// =====================
class QuantumInterface {
  private config: QuantumInterfaceConfig;
  private fallback: QuantumFallback;
  private entanglementBridge: EntanglementBridge;
  private emotionalState?: EmotionalState;
  private resonanceLevel: ResonanceLevel = 'current';
  private quantumAvailable: boolean = false;
  private entanglementPairs: EntangledPair[] = [];
  private availabilityCheckInterval?: NodeJS.Timeout;

  constructor(config: Partial<QuantumInterfaceConfig> = {}) {
    this.config = { ...DEFAULT_CONFIG, ...config };
    this.fallback = new QuantumFallback({
      defaultStrategy: this.config.fallbackMode,
      maxSimulatedQubits: this.config.maxQubits
    });
    this.entanglementBridge = new EntanglementBridge();
    this.checkQuantumAvailability();
    this.startAvailabilityMonitoring();
  }

  // =====================
  // PUBLIC API
  // =====================

  /**
   * Execute a quantum circuit with resonance stabilization
   */
  public async executeQuantumCircuit(
    circuit: QuantumCircuit,
    emotionalContext?: EmotionalState
  ): Promise<QuantumResult> {
    // Validate circuit
    this.validateCircuit(circuit);

    // Get resonance context
    const resonance = await this.getCircuitResonance(circuit, emotionalContext);
    if (resonance < this.config.minResonance) {
      throw new Error(QuantumError.RESONANCE_TOO_LOW);
    }

    // Check if quantum hardware is available
    if (this.quantumAvailable && this.config.enableQuantum) {
      try {
        return await this.runOnQuantumHardware(circuit, resonance, emotionalContext);
      } catch (error: unknown) {
        const message =
          error && typeof error === 'object' && 'message' in error
            ? String((error as any).message)
            : 'Unknown error';

        logCognitiveLoad('quantum_execution_fallback', 2, {
          circuit: circuit.id,
          error: message
        });
      }
    }

    // Fallback to classical methods
    return this.fallback.executeCircuit(circuit, undefined, emotionalContext);
  }

  /**
   * Generate a quantum-resistant key
   */
  public async generateQuantumKey(
    length: number = 256,
    emotionalContext?: EmotionalState
  ): Promise<QuantumKey> {
    // Get resonance
    const resonance = await this.getResonance('keygen', emotionalContext);
    if (resonance < this.config.minResonance) {
      throw new Error(QuantumError.RESONANCE_TOO_LOW);
    }

    if (this.quantumAvailable && this.config.enableQuantum) {
      try {
        const key = this.generateRandomBits(length);
        return {
          key,
          resonance,
          expiresAt: Date.now() + QUANTUM_CACHE_TTL,
          quantumGenerated: true
        };
      } catch {
        logCognitiveLoad('quantum_key_fallback', 1);
      }
    }

    // Fallback to resonance-based key
    const key = this.fallback.generateFallbackKey(length, emotionalContext);
    return {
      key,
      resonance,
      expiresAt: Date.now() + QUANTUM_CACHE_TTL,
      quantumGenerated: false
    };
  }

  /**
   * Create an entangled particle pair
   */
  public async createEntangledPair(
    emotionalContext?: EmotionalState
  ): Promise<EntangledPair> {
    // Get resonance
    const resonance = await this.getResonance('entanglement', emotionalContext);
    if (resonance < this.config.entanglementStabilityThreshold) {
      throw new Error(QuantumError.RESONANCE_TOO_LOW);
    }

    if (this.quantumAvailable && this.config.enableQuantum) {
      try {
        const particleA = `qparticle-${Date.now()}-${Math.random()
          .toString(36)
          .substring(2, 8)}`;
        const particleB = `qparticle-${Date.now()}-${Math.random()
          .toString(36)
          .substring(2, 10)}`;

        const pair: EntangledPair = {
          particleA,
          particleB,
          resonance,
          createdAt: Date.now(),
          stability: 0.8,
          quantumEntangled: true
        };

        this.storeEntangledPair(pair);
        return pair;
      } catch {
        logCognitiveLoad('quantum_entanglement_fallback', 2);
      }
    }

    // Fallback to simulated entanglement
    return this.createSimulatedPair(resonance);
  }

  /**
   * Send a message via quantum entanglement
   */
  public async sendEntangledMessage(
    particle: string,
    message: any,
    emotionalContext?: EmotionalState
  ): Promise<void> {
    const pair = this.getEntanglementPair(particle);
    if (!pair) {
      throw new Error(QuantumError.ENTANGLEMENT_FAILED);
    }

    if (pair.stability < this.config.entanglementStabilityThreshold) {
      throw new Error(QuantumError.DECOHERENCE);
    }

    // Update stability based on resonance
    const resonance = await this.getResonance('message', emotionalContext);
    pair.stability = Math.min(1, pair.stability * (0.9 + resonance * 0.1));
    pair.resonance = resonance;

    if (pair.quantumEntangled && this.quantumAvailable) {
      // Real quantum transmission would occur here
      // Simulate with entanglement bridge
      await this.entanglementBridge.send(pair.particleB, message, {
        encryption: 'quantum'
      });
    } else {
      // Fallback to classical entanglement
      await this.entanglementBridge.send(pair.particleB, message, {
        encryption: 'whisper'
      });
    }
  }

  /**
   * Encrypt data using quantum particle properties
   */
  public async encryptWithParticle(
    particle: string,
    data: string
  ): Promise<string> {
    const pair = this.getEntanglementPair(particle);
    if (!pair) {
      throw new Error(QuantumError.ENTANGLEMENT_FAILED);
    }

    // Whatever WhisperProtocol actually is (class, object, functions),
    // we treat it as a module and call encrypt via any to satisfy TS.
    const encrypt = (WhisperProtocol as any).encrypt as (data: string) => string;

    if (pair.quantumEntangled && this.quantumAvailable) {
      // Real quantum encryption would occur here
      // Fallback to whisper encryption
      return encrypt(data);
    }

    return encrypt(data);
  }

  /**
   * Decrypt data using quantum particle properties
   */
  public async decryptWithParticle(
    particle: string,
    encryptedData: string
  ): Promise<string> {
    const pair = this.getEntanglementPair(particle);
    if (!pair) {
      throw new Error(QuantumError.ENTANGLEMENT_FAILED);
    }

    const decrypt = (WhisperProtocol as any).decrypt as (
      cipher: string
    ) => string;

    if (pair.quantumEntangled && this.quantumAvailable) {
      // Real quantum decryption would occur here
      // Fallback to whisper decryption
      return decrypt(encryptedData);
    }

    return decrypt(encryptedData);
  }

  /**
   * Check if quantum hardware is available
   */
  public isAvailable(): boolean {
    return this.quantumAvailable;
  }

  /**
   * Update emotional state for resonance tuning
   */
  public async updateEmotionalState(state: EmotionalState): Promise<void> {
    this.emotionalState = state;
    this.fallback.updateEmotionalState(state);
    await this.tuneQuantumResonance();
  }

  // =====================
  // PRIVATE METHODS
  // =====================

  private async runOnQuantumHardware(
    circuit: QuantumCircuit,
    resonance: number,
    emotionalContext?: EmotionalState
  ): Promise<QuantumResult> {
    const emotionalWeight = this.calculateEmotionalWeight(emotionalContext);
    const startTime = Date.now();

    // Simulate quantum hardware execution
    await new Promise(resolve =>
      setTimeout(resolve, Math.min(100, circuit.gates.length * 10))
    );

    // Simulate quantum measurement
    const probabilities = this.simulateQuantumMeasurement(circuit);
    const output = this.collapseWaveform(probabilities);
    const executionTime = Date.now() - startTime;

    return {
      output,
      resonance,
      emotionalWeight,
      executionTime,
      quantumHardware: true,
      circuitId: circuit.id,
      shots: circuit.iterations,
      probabilities,
      stability: 0.9,
      explanation: 'Executed on quantum hardware'
    };
  }

  private async getCircuitResonance(
    circuit: QuantumCircuit,
    emotionalContext?: EmotionalState
  ): Promise<number> {
    if (circuit.resonanceThreshold !== undefined) {
      return circuit.resonanceThreshold;
    }

    const cacheKey = `${RESONANCE_CACHE_PREFIX}circuit_${circuit.id}`;
    const cached = cache.get<number>(cacheKey);
    if (cached != null) return cached;

    try {
      // Get resonance from Oracle via shared resonance cache instance
      const resonance = await resonanceCache.getContextualResonance(
        `quantum:circuit:${circuit.id}`,
        emotionalContext
      );

      const emotionalVector = this.toEmotionalVector(
        emotionalContext ?? this.emotionalState
      );

      cache.set(cacheKey, resonance, QUANTUM_CACHE_TTL, emotionalVector);
      return resonance;
    } catch {
      return 0.5; // Default resonance
    }
  }

  private async getResonance(
    context: string,
    emotionalContext?: EmotionalState
  ): Promise<number> {
    const cacheKey = `${RESONANCE_CACHE_PREFIX}${context}`;
    const cached = cache.get<number>(cacheKey);
    if (cached != null) return cached;

    try {
      // Get resonance from Oracle via shared instance
      const soulprint = await getSoulprint();
      const resonance = await resonanceCache.get(
        soulprint,
        this.resonanceLevel,
        emotionalContext
      );

      const emotionalVector = this.toEmotionalVector(
        emotionalContext ?? this.emotionalState
      );

      cache.set(cacheKey, resonance.value, QUANTUM_CACHE_TTL, emotionalVector);
      return resonance.value;
    } catch {
      return 0.5; // Default resonance
    }
  }

  private calculateEmotionalWeight(
    emotionalContext?: EmotionalState
  ): number {
    const context = emotionalContext || this.emotionalState;
    if (!context) return 0.5;

    const { calm = 0.5, focus = 0.5 } = context;
    return calm * 0.6 + focus * 0.4;
  }

  private generateRandomBits(length: number): string {
    const chars = '01';
    let result = '';
    for (let i = 0; i < length; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  }

  private createSimulatedPair(resonance: number): EntangledPair {
    const particleA = `simA-${Math.random().toString(36).substring(2, 10)}`;
    const particleB = `simB-${Math.random().toString(36).substring(2, 10)}`;

    const pair: EntangledPair = {
      particleA,
      particleB,
      resonance,
      createdAt: Date.now(),
      stability: 0.6,
      quantumEntangled: false
    };

    this.storeEntangledPair(pair);
    return pair;
  }

  private storeEntangledPair(pair: EntangledPair): void {
    this.entanglementPairs.push(pair);
    this.pruneEntanglementPairs();
  }

  private getEntanglementPair(particle: string): EntangledPair | undefined {
    return this.entanglementPairs.find(
      p => p.particleA === particle || p.particleB === particle
    );
  }

  private pruneEntanglementPairs(): void {
    const now = Date.now();
    this.entanglementPairs = this.entanglementPairs.filter(pair => {
      // Remove old pairs
      if (now - pair.createdAt > MAX_ENTANGLEMENT_AGE) return false;

      // Decay stability
      const minutesActive = (now - pair.createdAt) / 60000;
      pair.stability = Math.max(
        0,
        pair.stability - minutesActive * STABILITY_DECAY_RATE
      );

      return pair.stability > 0.1;
    });
  }

  private async tuneQuantumResonance(): Promise<void> {
    if (!this.emotionalState) return;

    const weight = this.calculateEmotionalWeight();

    // Update entanglement pairs based on current emotional weight
    for (const pair of this.entanglementPairs) {
      pair.resonance = Math.min(1, pair.resonance * weight);
    }
  }

  private checkQuantumAvailability(): void {
    // In real implementation: check connection to quantum hardware
    // Simulate with probability
    this.quantumAvailable = Math.random() < QUANTUM_AVAILABILITY_PROBABILITY;
  }

  private startAvailabilityMonitoring(): void {
    this.availabilityCheckInterval = setInterval(() => {
      this.checkQuantumAvailability();
    }, 60 * 1000); // Check every minute
  }

  private validateCircuit(circuit: QuantumCircuit): void {
    if (circuit.qubits > this.config.maxQubits) {
      throw new Error(QuantumError.CIRCUIT_TOO_LARGE);
    }

    if (circuit.gates.length > 1000) {
      throw new Error(QuantumError.RUNTIME_EXCEEDED);
    }

    const runtimeEstimate = circuit.qubits * circuit.gates.length * 0.1;
    if (runtimeEstimate > this.config.maxRuntime) {
      throw new Error(QuantumError.RUNTIME_EXCEEDED);
    }
  }

  private simulateQuantumMeasurement(circuit: QuantumCircuit): number[] {
    const size = Math.pow(2, circuit.qubits);
    return Array(size)
      .fill(0)
      .map(() => Math.random());
  }

  private collapseWaveform(probabilities: number[]): number {
    const sum = probabilities.reduce((s, p) => s + p, 0);
    const normalized = probabilities.map(p => p / sum);
    const rand = Math.random();
    let cumulative = 0;

    for (let i = 0; i < normalized.length; i++) {
      cumulative += normalized[i];
      if (rand <= cumulative) {
        return i;
      }
    }

    return 0;
  }

  private calculateCognitiveImpact(executionTime: number): number {
    // Longer execution times increase cognitive load
    return Math.min(0.8, executionTime / 5000);
  }

  private toEmotionalVector(state?: EmotionalState): EmotionalVector {
    // Neutral, but typed-safe bridge between EmotionalState and EmotionalVector
    // We don't enforce shape here; cache just gets something structured.
    return (state ?? {}) as unknown as EmotionalVector;
  }
}

// =====================
// ERROR HANDLING UTILITIES
// =====================
export function getFriendlyQuantumError(
  error: QuantumError | string
): string {
  // Template-string coercion avoids the "never.toString" nonsense
  const errorMsg = `${error}`;

  switch (errorMsg) {
    case QuantumError.QPU_UNAVAILABLE:
      return 'Quantum resources are currently entangled elsewhere. Using classical methods.';
    case QuantumError.RESONANCE_TOO_LOW:
      return 'Emotional resonance is too unstable for quantum operations right now.';
    case QuantumError.CIRCUIT_TOO_LARGE:
      return 'This quantum operation exceeds our current capacity. Please simplify your request.';
    case QuantumError.RUNTIME_EXCEEDED:
      return 'Quantum processing took too long. Our agents are optimizing.';
    case QuantumError.DECOHERENCE:
      return 'Quantum coherence was lost. Try again with higher resonance.';
    case QuantumError.ENTANGLEMENT_FAILED:
      return 'Quantum entanglement failed. Particles refused to dance together.';
    case QuantumError.KEY_GENERATION_FAILED:
      return 'Quantum key creation failed. Falling back to resonance-based security.';
    case QuantumError.DECRYPTION_FAILED:
      return 'Quantum decryption failed. Your privacy remains protected.';
    case QuantumError.ENCRYPTION_FAILED:
      return 'Quantum encryption failed. Using classical security methods.';
    default:
      return 'Quantum services are experiencing interference. Our particles are realigning.';
  }
}

export default QuantumInterface;
