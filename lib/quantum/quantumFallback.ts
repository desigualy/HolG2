// lib/quantum/quantumFallback.ts
import { ResonanceCache } from '../resonance/resonanceCache';
import { EmotionalState } from '../../types/emotional';
import { WhisperProtocol } from '../security/whisperProtocol';

// =====================
// TYPES & INTERFACES
// =====================

export type QuantumGate = {
  type: 'H' | 'X' | 'Y' | 'Z' | 'CX' | 'CZ' | 'SWAP' | 'MEASURE' | 'RESONANCE';
  targets: number[];
  controls?: number[];
  angle?: number; // For rotation gates
};

export type QuantumCircuit = {
  id: string;
  gates: QuantumGate[];
  qubits: number;
  iterations: number;
  resonanceThreshold?: number;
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
  ENCRYPTION_FAILED = 'ENCRYPTION_FAILED',
  COGNITIVE_OVERLOAD = 'COGNITIVE_OVERLOAD',
}

export type FallbackStrategy =
  | 'simulated'
  | 'resonance'
  | 'hybrid'
  | 'emotional'
  | 'classical';

export type QuantumFallbackConfig = {
  defaultStrategy: FallbackStrategy;
  resonanceThreshold: number;
  maxSimulatedQubits: number;
  maxRuntime: number; // ms
  cacheTTL: number;
  cognitiveLoadProtection: boolean;
};

export type SimulatedQuantumResult = {
  output: any;
  probabilities: number[];
  executionTime: number;
};

export type FallbackQuantumResult = QuantumResult & {
  cognitiveLoadImpact?: number;
};

export type ResonanceLevelFallback =
  | 'current'
  | 'baseline'
  | 'peak'
  | 'valley'
  | 'forecast'
  | (string & {});

// =====================
// CONSTANTS
// =====================

const DEFAULT_CONFIG: QuantumFallbackConfig = {
  defaultStrategy: 'hybrid',
  resonanceThreshold: 0.4,
  maxSimulatedQubits: 12,
  maxRuntime: 3000, // 3 seconds
  cacheTTL: 10 * 60 * 1000, // 10 minutes
  cognitiveLoadProtection: true
};

const COGNITIVE_LOAD_THRESHOLD = 0.85;
const RESONANCE_CACHE_PREFIX = 'quantum_fallback_';

// =====================
// LOCAL CACHE (DECOUPLED FROM utils/cache.ts)
// =====================

type LocalCacheEntry<T> = {
  value: T;
  expiresAt: number;
};

const localCache = new Map<string, LocalCacheEntry<any>>();

function localCacheGet<T>(key: string): T | null {
  const entry = localCache.get(key);
  if (!entry) return null;
  if (entry.expiresAt < Date.now()) {
    localCache.delete(key);
    return null;
  }
  return entry.value as T;
}

function localCacheSet<T>(key: string, value: T, ttlMs: number): void {
  const expiresAt = Date.now() + ttlMs;
  localCache.set(key, { value, expiresAt });
}

// =====================
// QUANTUM FALLBACK SERVICE
// =====================

class QuantumFallback {
  private config: QuantumFallbackConfig;
  private emotionalState?: EmotionalState;
  private resonanceLevel: ResonanceLevelFallback = 'current';
  private resonanceCache: ResonanceCache;

  constructor(config: Partial<QuantumFallbackConfig> = {}) {
    this.config = { ...DEFAULT_CONFIG, ...config };
    this.resonanceCache = new ResonanceCache();
  }

  // =====================
  // PUBLIC API
  // =====================

  /**
   * Execute a quantum circuit using fallback methods
   */
  public async executeCircuit(
    circuit: QuantumCircuit,
    strategy?: FallbackStrategy,
    emotionalContext?: EmotionalState
  ): Promise<QuantumResult> {
    // Validate circuit
    this.validateCircuit(circuit);

    // Check cognitive load
    if (this.config.cognitiveLoadProtection && this.isCognitiveOverloaded()) {
      return this.createFallbackResult(
        circuit,
        QuantumError.COGNITIVE_OVERLOAD,
        emotionalContext
      );
    }

    // Determine strategy
    const fallbackStrategy =
      strategy || this.determineStrategy(circuit, emotionalContext);

    // Get resonance
    const resonance = await this.getCircuitResonance(
      circuit,
      emotionalContext
    );
    const emotionalWeight = this.calculateEmotionalWeight(emotionalContext);

    try {
      let result: QuantumResult;
      switch (fallbackStrategy) {
        case 'simulated':
          result = await this.simulateQuantum(
            circuit,
            resonance,
            emotionalWeight
          );
          break;
        case 'resonance':
          result = this.resonanceComputation(
            circuit,
            resonance,
            emotionalWeight
          );
          break;
        case 'emotional':
          result = this.emotionalComputation(
            circuit,
            emotionalContext,
            emotionalWeight
          );
          break;
        case 'classical':
          result = this.classicalComputation(circuit, emotionalWeight);
          break;
        case 'hybrid':
        default:
          result = await this.hybridComputation(
            circuit,
            resonance,
            emotionalContext,
            emotionalWeight
          );
      }

      // Add explanation
      (result as FallbackQuantumResult).explanation = this.generateExplanation(
        circuit,
        result,
        fallbackStrategy
      );

      return result;
    } catch (error: any) {
      return this.createFallbackResult(
        circuit,
        error?.message || `${error}` || 'MODEL_FAILURE',
        emotionalContext
      );
    }
  }

  /**
   * Generate a fallback quantum key
   */
  public generateFallbackKey(
    length: number = 256,
    emotionalContext?: EmotionalState
  ): string {
    const resonance = this.getResonance('keygen', emotionalContext) ?? 0.5;
    return this.generateResonanceKey(length, resonance);
  }

  /**
   * Create simulated entangled pair
   */
  public createSimulatedEntanglement(
    emotionalContext?: EmotionalState
  ): { particleA: string; particleB: string } {
    const resonance = this.getResonance('entanglement', emotionalContext) ?? 0.6;
    return {
      particleA: `simA-${Math.random().toString(36).substring(2, 10)}`,
      particleB: `simB-${Math.random().toString(36).substring(2, 10)}`
    };
  }

  /**
   * Update emotional state for resonance tuning
   */
  public updateEmotionalState(state: EmotionalState): void {
    this.emotionalState = state;
  }

  // =====================
  // FALLBACK STRATEGIES
  // =====================

  private async simulateQuantum(
    circuit: QuantumCircuit,
    resonance: number,
    emotionalWeight: number
  ): Promise<QuantumResult> {
    if (circuit.qubits > this.config.maxSimulatedQubits) {
      throw new Error(QuantumError.CIRCUIT_TOO_LARGE);
    }

    const startTime = Date.now();
    const simulated = this.simulateCircuit(circuit);
    const executionTime = Date.now() - startTime;

    const result: FallbackQuantumResult = {
      output: simulated.output,
      resonance,
      emotionalWeight,
      executionTime,
      quantumHardware: false,
      circuitId: circuit.id,
      shots: circuit.iterations,
      probabilities: simulated.probabilities,
      stability: 0.7,
      explanation: 'Classical simulation',
      cognitiveLoadImpact: this.calculateCognitiveImpact(
        circuit,
        executionTime
      )
    };

    return result;
  }

  private resonanceComputation(
    circuit: QuantumCircuit,
    resonance: number,
    emotionalWeight: number
  ): QuantumResult {
    const outcomes = this.getResonanceOutcomes(circuit);
    const output =
      outcomes.length > 0
        ? outcomes[Math.floor(resonance * outcomes.length) % outcomes.length]
        : 0;
    const stability = Math.min(0.9, resonance * 1.2);

    const result: FallbackQuantumResult = {
      output,
      resonance,
      emotionalWeight,
      executionTime: 10, // Minimal time
      quantumHardware: false,
      circuitId: circuit.id,
      shots: circuit.iterations,
      probabilities: [],
      stability,
      explanation: 'Resonance-based computation',
      cognitiveLoadImpact: 0.2
    };

    return result;
  }

  private emotionalComputation(
    circuit: QuantumCircuit,
    emotionalContext: EmotionalState | undefined,
    emotionalWeight: number
  ): QuantumResult {
    const context = emotionalContext || this.emotionalState;
    if (!context) {
      return this.classicalComputation(circuit, emotionalWeight);
    }

    // Use emotional state to influence outcome
    const calm = (context as any).calm ?? 0.5;
    const output = Math.round(calm * 10) % 2; // Binary decision based on calm

    const result: FallbackQuantumResult = {
      output,
      resonance: emotionalWeight,
      emotionalWeight,
      executionTime: 5,
      quantumHardware: false,
      circuitId: circuit.id,
      shots: circuit.iterations,
      probabilities: [],
      stability: calm,
      explanation: 'Emotionally-influenced computation',
      cognitiveLoadImpact: 0.3
    };

    return result;
  }

  private classicalComputation(
    circuit: QuantumCircuit,
    emotionalWeight: number
  ): QuantumResult {
    // Simple deterministic result
    const output = circuit.gates.length % 2; // Binary output

    const result: FallbackQuantumResult = {
      output,
      resonance: 0.5,
      emotionalWeight,
      executionTime: 1,
      quantumHardware: false,
      circuitId: circuit.id,
      shots: circuit.iterations,
      probabilities: [],
      stability: 0.6,
      explanation: 'Classical deterministic computation',
      cognitiveLoadImpact: 0.1
    };

    return result;
  }

  private async hybridComputation(
    circuit: QuantumCircuit,
    resonance: number,
    emotionalContext: EmotionalState | undefined,
    emotionalWeight: number
  ): Promise<QuantumResult> {
    try {
      // Try simulation first
      const simulated = await this.simulateQuantum(
        circuit,
        resonance,
        emotionalWeight
      );

      // Apply emotional adjustment
      if (emotionalContext) {
        simulated.output = this.applyEmotionalBias(
          simulated.output,
          emotionalContext
        );
      }

      // Add resonance stability
      simulated.stability = Math.min(
        0.95,
        simulated.stability * (1 + (resonance - 0.5))
      );
      return simulated;
    } catch {
      // Fallback to resonance computation
      return this.resonanceComputation(circuit, resonance, emotionalWeight);
    }
  }

  // =====================
  // SUPPORT METHODS
  // =====================

  private validateCircuit(circuit: QuantumCircuit): void {
    if (circuit.qubits > 20) {
      throw new Error(QuantumError.CIRCUIT_TOO_LARGE);
    }

    if (circuit.gates.length > 1000) {
      throw new Error(QuantumError.RUNTIME_EXCEEDED);
    }
  }

  private determineStrategy(
    circuit: QuantumCircuit,
    emotionalContext?: EmotionalState
  ): FallbackStrategy {
    // Check for resonance requirements
    if (
      (circuit as any).resonanceThreshold &&
      (circuit as any).resonanceThreshold > this.config.resonanceThreshold
    ) {
      return 'resonance';
    }

    // Check for emotional context
    if (emotionalContext || this.emotionalState) {
      return 'emotional';
    }

    // Check circuit size
    if (circuit.qubits <= this.config.maxSimulatedQubits) {
      return 'simulated';
    }

    return this.config.defaultStrategy;
  }

  private async getCircuitResonance(
    circuit: QuantumCircuit,
    emotionalContext?: EmotionalState
  ): Promise<number> {
    if ((circuit as any).resonanceThreshold !== undefined) {
      return (circuit as any).resonanceThreshold;
    }

    const cacheKey = `${RESONANCE_CACHE_PREFIX}circuit_${circuit.id}`;
    const cached = localCacheGet<number>(cacheKey);
    if (cached != null) return cached;

    try {
      // Get resonance from Oracle (via resonance cache)
      const resonance = await this.resonanceCache.getContextualResonance(
        `quantum:circuit:${circuit.id}`,
        emotionalContext
      );

      localCacheSet(cacheKey, resonance, this.config.cacheTTL);
      return resonance;
    } catch {
      return 0.5; // Default resonance
    }
  }

  private getResonance(
    context: string,
    emotionalContext?: EmotionalState
  ): number | null {
    const cacheKey = `${RESONANCE_CACHE_PREFIX}${context}`;
    const cached = localCacheGet<number>(cacheKey);
    if (cached != null) return cached;

    return 0.5; // Fallback resonance
  }

  private calculateEmotionalWeight(
    emotionalContext?: EmotionalState
  ): number {
    const context = emotionalContext || this.emotionalState;
    if (!context) return 0.5;

    const calm = (context as any).calm ?? 0.5;
    const focus = (context as any).focus ?? 0.5;
    return calm * 0.6 + focus * 0.4;
  }

  private simulateCircuit(circuit: QuantumCircuit): SimulatedQuantumResult {
    const startTime = Date.now();
    const stateVector = this.initializeStateVector(circuit.qubits);
    let currentState = stateVector;

    for (const gate of circuit.gates as any[]) {
      if (gate.type === 'MEASURE') {
        const output = this.measureState(currentState, circuit.iterations);
        return {
          output,
          probabilities: currentState.map(a => a * a),
          executionTime: Date.now() - startTime
        };
      }
      currentState = this.applyGate(currentState, gate as any);
    }

    // Default measurement if none specified
    const output = this.measureState(currentState, circuit.iterations);
    return {
      output,
      probabilities: currentState.map(a => a * a),
      executionTime: Date.now() - startTime
    };
  }

  private initializeStateVector(qubits: number): number[] {
    const size = Math.pow(2, qubits);
    const stateVector = new Array(size).fill(0);
    stateVector[0] = 1; // Initialize to |0...0⟩
    return stateVector;
  }

  private applyGate(stateVector: number[], gate: any): number[] {
    // Simplified Hadamard gate for qubit 0
    if (gate.type === 'H' && gate.targets?.includes(0)) {
      return stateVector.map((_, i) => (i % 2 === 0 ? 0.707 : -0.707));
    }

    // Identity gate for others
    return stateVector;
  }

  private measureState(stateVector: number[], shots: number): number {
    const probabilities = stateVector.map(amp => amp * amp);
    const rand = Math.random();
    let cumulative = 0;

    for (let i = 0; i < probabilities.length; i++) {
      cumulative += probabilities[i];
      if (rand <= cumulative) {
        return i;
      }
    }

    return 0;
  }

  private getResonanceOutcomes(circuit: QuantumCircuit): number[] {
    // Extract measurement targets
    return (circuit.gates as any[])
      .filter(g => g.type === 'MEASURE')
      .flatMap(g => g.targets ?? []);
  }

  private applyEmotionalBias(output: number, context: EmotionalState): number {
    const calm = (context as any).calm ?? 0.5;
    const happy = (context as any).happy ?? 0.5;

    // Bias toward 0 when calm, toward 1 when happy
    if (calm > 0.7) return 0;
    if (happy > 0.7) return 1;
    return output;
  }

  private generateResonanceKey(length: number, resonance: number): string {
    const chars = '01'; // Binary key
    let key = '';

    // Use resonance to seed randomness
    const seed = Math.floor(resonance * 1000);
    const random = this.deterministicRandom(seed);

    for (let i = 0; i < length; i++) {
      key += chars.charAt(Math.floor(random() * chars.length));
    }
    return key;
  }

  private deterministicRandom(seed: number): () => number {
    // Simple deterministic PRNG for consistent results
    let state = seed;
    return () => {
      state = (state * 9301 + 49297) % 233280;
      return state / 233280;
    };
  }

  private calculateCognitiveImpact(
    circuit: QuantumCircuit,
    executionTime: number
  ): number {
    // Higher qubits and longer runtime increase cognitive load
    let impact = 0.3; // Base impact

    if (circuit.qubits > 5) impact += 0.2;
    if (executionTime > 1000) impact += 0.3;
    if (circuit.iterations > 100) impact += 0.1;

    return Math.min(1, impact);
  }

  private generateExplanation(
    circuit: QuantumCircuit,
    result: QuantumResult,
    strategy: FallbackStrategy
  ): string {
    const strategies: Record<FallbackStrategy, string> = {
      simulated: 'Classical simulation',
      resonance: 'Resonance-based computation',
      emotional: 'Emotionally-influenced computation',
      classical: 'Classical deterministic computation',
      hybrid: 'Hybrid quantum-classical approach'
    };

    return `${strategies[strategy]} with ${Math.round(
      result.resonance * 100
    )}% resonance stability`;
  }

  private createFallbackResult(
    circuit: QuantumCircuit,
    error: any,
    emotionalContext?: EmotionalState
  ): QuantumResult {
    const errorMsg =
      typeof error === 'string' ? error : `${error}` || 'MODEL_FAILURE';
    const resonance = this.getResonance('fallback', emotionalContext) ?? 0.4;
    const emotionalWeight = this.calculateEmotionalWeight(emotionalContext);

    const result: FallbackQuantumResult = {
      output: 0, // Safe default
      resonance,
      emotionalWeight,
      executionTime: 0,
      quantumHardware: false,
      circuitId: circuit.id,
      shots: circuit.iterations,
      probabilities: [],
      stability: 0.5,
      explanation: getFriendlyFallbackError(errorMsg),
      cognitiveLoadImpact: 0.4
    };

    return result;
  }

  private isCognitiveOverloaded(): boolean {
    // In real implementation, this would check actual cognitive load metrics
    return Math.random() > COGNITIVE_LOAD_THRESHOLD;
  }
}

// =====================
// ERROR HANDLING UTILITIES
// =====================

export function getFriendlyFallbackError(error: QuantumError | string): string {
  const errorMsg = typeof error === 'string' ? error : `${error}`;

  switch (errorMsg) {
    case QuantumError.CIRCUIT_TOO_LARGE:
      return 'This quantum operation is too complex for simulation. Please simplify your request.';
    case QuantumError.RUNTIME_EXCEEDED:
      return 'Quantum simulation took too long. Our agents are optimizing.';
    case QuantumError.COGNITIVE_OVERLOAD:
      return "We're protecting your cognitive load by not simulating this right now.";
    default:
      return 'Quantum fallback services are realigning. Try again with classical methods.';
  }
}

export default QuantumFallback;
