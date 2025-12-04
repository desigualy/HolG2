// services/voice/voiceFirstService.ts

import { ResonanceMappingService } from '@/services/emotional/resonanceMappingService';
import { SoulprintService } from '@/services/soulprint/soulprintService';
import { VoiceToneAnalyzer } from '@/lib/voice/voiceToneAnalyzer';
import { NeurodiverseSpeechAdapter } from '@/lib/voice/neurodiverseSpeechAdapter';
import { WhisperProtocol } from '@/lib/security/whisperProtocol';
import { AgentRouter } from '@/lib/agents/agentRouter';
import { EventEmitter } from 'events';
import type { ResonanceMapping as BaseResonanceMapping } from '@/types/resonance';

// ---------- Local structural types (decoupled from broken exports) ----------

export interface EmotionAwareResponse {
  text: string;
  tone: string;
  emotionalState: EmotionalState;
  resonanceLevel: string;
  cognitiveLoad: number;
}

// Extend canonical resonance mapping with local optional fields
export interface ResonanceMapping extends BaseResonanceMapping {
  toneProfile?: string;
  contentComplexity?: 'simplified' | 'normal' | string;
}

export type VoiceProcessingResult = any;

// Local structural voice types
export interface VoiceInput {
  transcript: string;
  timestamp: string;
  confidence: number;
  isFinal: boolean;
}

export type VoiceOutput = EmotionAwareResponse;

const SPEECH_RECOGNITION_TIMEOUT = 10000; // 10 seconds
const MAX_SPEECH_LENGTH = 30000; // 30 seconds

// Minimal structural type for recognition events (replaces SpeechRecognitionEvent)
interface RecognitionResultEvent extends Event {
  readonly resultIndex: number;
  readonly results: SpeechRecognitionResultList;
}

// ---------- Local emotional state service (shared only within this module) ----------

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

export interface EmotionalTrigger {
  type: string;
  source: string;
  impact: number; // -1 to +1, roughly
  timestamp: string;
}

/**
 * Minimal Neurodiverse-aware Emotional State Service
 * Used only by VoiceFirstService for runtime emotional adaptation.
 */
class EmotionalStateService extends EventEmitter {
  private static instance: EmotionalStateService | null = null;

  private state: EmotionalState = {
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
    // Hook external inputs later (UI events, sensor feeds, etc.)
    return;
  }

  public getState(): EmotionalState {
    return this.state;
  }

  /**
   * Merge partial state and emit change.
   */
  public updateState(partial: Partial<EmotionalState>): void {
    this.state = {
      ...this.state,
      ...partial,
    };
    this.emit('stateChange', this.state);
  }

  /**
   * Add a trigger (e.g. from tone analysis) and adjust state.
   */
  public addTrigger(trigger: EmotionalTrigger): void {
    // Simple heuristic state update from trigger impact
    const clampedImpact = Math.max(-1, Math.min(1, trigger.impact ?? 0));

    // Adjust cognitive load
    const nextLoad = Math.max(
      0,
      Math.min(1, this.state.cognitiveLoad + clampedImpact * 0.15)
    );

    // Derive resonance level from cognitive load
    let resonanceLevel: ResonanceLevel = this.state.resonanceLevel;
    if (nextLoad < 0.25) {
      resonanceLevel = 'calm';
    } else if (nextLoad < 0.5) {
      resonanceLevel = 'engaged';
    } else if (nextLoad < 0.75) {
      resonanceLevel = 'stressed';
    } else {
      resonanceLevel = 'overwhelmed';
    }

    this.state = {
      resonanceLevel,
      cognitiveLoad: nextLoad,
    };

    this.emit('trigger', trigger);
    this.emit('stateChange', this.state);
  }
}

// ---------- Voice-first runtime service ----------

export class VoiceFirstService {
  private static instance: VoiceFirstService;
  private emotionalService: EmotionalStateService;
  private resonanceService: ResonanceMappingService;
  private soulprintService: SoulprintService;
  private recognition: any = null; // SpeechRecognition-like instance
  private synthesis: SpeechSynthesis | null = null;
  private isListening = false;
  private isSpeaking = false;
  private currentUtterance: SpeechSynthesisUtterance | null = null;
  private audioContext: AudioContext | null = null;
  private inputBuffer: VoiceInput[] = [];
  private outputBuffer: VoiceOutput[] = [];

  private constructor() {
    this.emotionalService = EmotionalStateService.getInstance();
    this.resonanceService = ResonanceMappingService.getInstance();
    this.soulprintService = SoulprintService.getInstance();

    // Initialize speech APIs
    if (typeof window !== 'undefined') {
      const SpeechRecognitionCtor =
        (window as any).SpeechRecognition ||
        (window as any).webkitSpeechRecognition;

      if (SpeechRecognitionCtor) {
        this.recognition = new SpeechRecognitionCtor();
        this.configureRecognition();
      }

      this.synthesis = window.speechSynthesis;
    }
  }

  public static getInstance(): VoiceFirstService {
    if (!VoiceFirstService.instance) {
      VoiceFirstService.instance = new VoiceFirstService();
    }
    return VoiceFirstService.instance;
  }

  public async initialize(): Promise<void> {
    await this.emotionalService.initialize();
    await this.resonanceService.initialize();
    await this.soulprintService.initialize();

    // Initialize audio context
    if (typeof window !== 'undefined') {
      const AudioCtx =
        (window as any).AudioContext || (window as any).webkitAudioContext;
      if (AudioCtx) {
        this.audioContext = new AudioCtx();
      }
    }

    // Load neurodiverse profiles
    NeurodiverseSpeechAdapter.loadProfiles();
  }

  public async startListening(): Promise<void> {
    if (!this.recognition) {
      throw new Error('Speech recognition not supported');
    }

    if (this.isListening) return;

    try {
      this.isListening = true;
      this.recognition.start();
    } catch (error) {
      console.error('Error starting speech recognition:', error);
      this.isListening = false;
      throw new Error('Failed to start listening');
    }
  }

  public stopListening(): void {
    if (this.recognition && this.isListening) {
      this.recognition.stop();
      this.isListening = false;
    }
  }

  public async speak(response: EmotionAwareResponse): Promise<void> {
    if (!this.synthesis) {
      throw new Error('Speech synthesis not supported');
    }

    if (this.isSpeaking) {
      this.outputBuffer.push(response);
      return;
    }

    this.isSpeaking = true;

    try {
      // Apply emotional resonance adjustments
      const resonanceMapping = this.resonanceService.getCurrentMapping() as unknown as ResonanceMapping;
      const adaptedResponse = this.applyResonanceAdjustments(
        response,
        resonanceMapping
      );

      // Create utterance
      const utterance = new SpeechSynthesisUtterance(adaptedResponse.text);

      // Apply neurodiverse speech settings
      NeurodiverseSpeechAdapter.applySettings(utterance, resonanceMapping);

      // Apply emotional tone
      const tone = VoiceToneAnalyzer.getToneParameters(adaptedResponse.tone);
      utterance.rate = tone.rate;
      utterance.pitch = tone.pitch;

      // Set up event handlers
      utterance.onend = () => {
        this.isSpeaking = false;
        this.processOutputBuffer();
      };

      utterance.onerror = (event) => {
        console.error('Speech synthesis error:', event);
        this.isSpeaking = false;
        this.processOutputBuffer();
      };

      // Speak
      this.currentUtterance = utterance;
      this.synthesis.speak(utterance);
    } catch (error) {
      console.error('Error in speech synthesis:', error);
      this.isSpeaking = false;
    }
  }

  public async processVoiceInput(input: string): Promise<EmotionAwareResponse> {
    try {
      // Analyze emotional tone
      const toneAnalysis = await VoiceToneAnalyzer.analyze(input);

      // Update emotional state
      this.emotionalService.addTrigger({
        type: 'voice-input',
        source: 'user',
        impact: toneAnalysis.impact,
        timestamp: new Date().toISOString(),
      });

      // Route to appropriate agent
      const agentResponse = await AgentRouter.route(input, toneAnalysis);

      // Get current emotional state
      const emotionState = this.emotionalService.getState();

      return {
        text: agentResponse.content,
        tone: agentResponse.tone,
        emotionalState: emotionState,
        resonanceLevel: emotionState.resonanceLevel,
        cognitiveLoad: emotionState.cognitiveLoad,
      };
    } catch (error) {
      console.error('Voice processing error:', error);

      // Fallback to Miss Triv
      const fallbackState = this.emotionalService.getState();
      return {
        text:
          "I'm having trouble understanding. Could you please rephrase or try again later?",
        tone: 'reassuring',
        emotionalState: fallbackState,
        resonanceLevel: 'calm',
        cognitiveLoad: 0.3,
      };
    }
  }

  public generateTextResponse(response: EmotionAwareResponse): string {
    // Apply dyslexia-friendly formatting
    const resonanceMapping = this.resonanceService.getCurrentMapping() as unknown as ResonanceMapping;

    let formattedText = response.text;

    if (resonanceMapping.contentComplexity === 'simplified') {
      formattedText = this.simplifyText(response.text);
    }

    // Add emotional resonance markers
    return `[${response.tone}:${response.resonanceLevel}] ${formattedText}`;
  }

  public pauseSpeech(): void {
    if (this.synthesis && this.isSpeaking) {
      this.synthesis.pause();
    }
  }

  public resumeSpeech(): void {
    if (this.synthesis && this.isSpeaking) {
      this.synthesis.resume();
    }
  }

  public cancelSpeech(): void {
    if (this.synthesis && this.isSpeaking) {
      this.synthesis.cancel();
      this.isSpeaking = false;
      this.currentUtterance = null;
    }
  }

  public enableEchoReduction(): void {
    if (!this.audioContext) return;

    // Create echo suppressor
    const processor = this.audioContext.createScriptProcessor(1024, 1, 1);
    processor.onaudioprocess = (event) => {
      const input = event.inputBuffer.getChannelData(0);
      const output = event.outputBuffer.getChannelData(0);

      // Simple echo reduction algorithm
      for (let i = 0; i < input.length; i++) {
        output[i] = input[i] * 0.7; // Reduce amplitude
      }
    };

    // Connect to audio context
    const source = this.audioContext.createMediaStreamSource(
      this.getUserMediaStream()
    );
    source.connect(processor);
    processor.connect(this.audioContext.destination);
  }

  private configureRecognition(): void {
    if (!this.recognition) return;

    this.recognition.continuous = true;
    this.recognition.interimResults = true;
    this.recognition.maxAlternatives = 3;

    // Set neurodiverse-friendly defaults
    this.recognition.lang = 'en-US';

    // Event handlers
    this.recognition.onresult = (event: RecognitionResultEvent) => {
      this.handleRecognitionResult(event);
    };

    // lib.dom doesn’t always have SpeechRecognitionErrorEvent, so keep this `any`
    this.recognition.onerror = (event: any) => {
      console.error('Speech recognition error:', event?.error ?? event);
      this.isListening = false;
    };

    this.recognition.onend = () => {
      this.isListening = false;
    };
  }

  private async handleRecognitionResult(
    event: RecognitionResultEvent
  ): Promise<void> {
    const result = event.results[event.resultIndex];
    const transcript = result[0].transcript.trim();

    // Skip empty or interim results
    if (!transcript || result.isFinal === false) return;

    // Check for voice commands
    if (this.isSystemCommand(transcript)) {
      this.handleVoiceCommand(transcript);
      return;
    }

    // Create voice input package
    const input: VoiceInput = {
      transcript,
      timestamp: new Date().toISOString(),
      confidence: result[0].confidence,
      isFinal: result.isFinal,
    };

    // Encrypt sensitive input (typed through any to satisfy TS)
    (WhisperProtocol as any).encrypt?.(
      JSON.stringify(input),
      process.env.VOICE_ENCRYPTION_KEY!
    );

    // Process input
    this.inputBuffer.push(input);
    const response = await this.processVoiceInput(transcript);

    // Remove processed input
    this.inputBuffer = this.inputBuffer.filter(
      (i) => i.timestamp !== input.timestamp
    );

    // Speak response
    this.speak(response);
  }

  private isSystemCommand(transcript: string): boolean {
    const commands = [
      'pause',
      'stop',
      'resume',
      'cancel',
      'slower',
      'faster',
      'simpler',
      'louder',
    ];

    return commands.some((cmd) =>
      transcript.toLowerCase().startsWith(cmd)
    );
  }

  private handleVoiceCommand(command: string): void {
    const cmd = command.toLowerCase();

    if (cmd.startsWith('pause') || cmd.startsWith('stop')) {
      this.pauseSpeech();
    } else if (cmd.startsWith('resume')) {
      this.resumeSpeech();
    } else if (cmd.startsWith('cancel')) {
      this.cancelSpeech();
    } else if (cmd.startsWith('slower')) {
      this.adjustSpeechRate(-0.2);
    } else if (cmd.startsWith('faster')) {
      this.adjustSpeechRate(0.2);
    } else if (cmd.startsWith('simpler')) {
      const current = this.emotionalService.getState();
      this.emotionalService.updateState({
        cognitiveLoad: Math.max(0, current.cognitiveLoad - 0.1),
      });
    } else if (cmd.startsWith('louder')) {
      // Volume control could be wired to an audio graph here
    }
  }

  private adjustSpeechRate(delta: number): void {
    if (!this.currentUtterance || !this.synthesis) return;

    const newRate = Math.max(
      0.5,
      Math.min(2.0, this.currentUtterance.rate + delta)
    );

    // Cancel current utterance and reschedule with adjusted rate
    const text = this.currentUtterance.text;
    const pitch = this.currentUtterance.pitch;
    this.cancelSpeech();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = newRate;
    utterance.pitch = pitch;

    utterance.onend = () => {
      this.isSpeaking = false;
      this.processOutputBuffer();
    };

    utterance.onerror = (event) => {
      console.error('Speech synthesis error after rate change:', event);
      this.isSpeaking = false;
      this.processOutputBuffer();
    };

    this.currentUtterance = utterance;
    this.isSpeaking = true;
    this.synthesis.speak(utterance);
  }

  private applyResonanceAdjustments(
    response: EmotionAwareResponse,
    mapping: ResonanceMapping
  ): EmotionAwareResponse {
    let adjustedText = response.text;

    // Apply cognitive load reduction
    if (mapping.cognitiveLoadReduction > 0.3) {
      adjustedText = this.simplifyText(adjustedText);
    }

    // Apply tone profile
    if (mapping.toneProfile && mapping.toneProfile !== response.tone) {
      return {
        ...response,
        text: adjustedText,
        tone: mapping.toneProfile,
      };
    }

    return { ...response, text: adjustedText };
  }

  private simplifyText(text: string): string {
    // Simple text simplification
    return text
      .replace(/\bhowever\b/gi, 'but')
      .replace(/\bconsequently\b/gi, 'so')
      .replace(/\bapproximately\b/gi, 'about')
      .replace(/, /g, ' ')
      .replace(/; /g, '. ')
      .replace(/\(.*?\)/g, '') // Remove parentheses
      .replace(/\s{2,}/g, ' '); // Remove extra spaces
  }

  private processOutputBuffer(): void {
    if (this.outputBuffer.length > 0 && !this.isSpeaking) {
      const nextResponse = this.outputBuffer.shift();
      if (nextResponse) this.speak(nextResponse);
    }
  }

  private getUserMediaStream(): MediaStream {
    // Implementation for getting user media stream – to be wired to
    // navigator.mediaDevices.getUserMedia in a real runtime.
    throw new Error('Not implemented');
  }
}

// Export singleton instance
export const voiceFirstService = VoiceFirstService.getInstance();

// --- Fetch-based voice processing helper (bottom section) ---

// Local resonance headers helper – replaces missing lib/emotional export
const getResonanceHeaders = (resonance: number): Record<string, string> => {
  return {
    'X-Resonance-Level': String(resonance),
  };
};

export const processVoiceInput = async ({
  input,
  confidence,
  soulprint,
  resonance,
  onProgress,
}: {
  input: string;
  confidence: number;
  soulprint: string;
  resonance: number;
  onProgress?: (progress: number) => void;
}): Promise<VoiceProcessingResult> => {
  try {
    // Simulate progress updates
    const updateProgress = (p: number) => {
      if (onProgress) onProgress(p);
    };

    updateProgress(0.2);

    const response = await fetch('/api/voice/process', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Soulprint': soulprint,
        ...getResonanceHeaders(resonance),
      },
      body: JSON.stringify({
        input,
        confidence,
        resonance,
      }),
    });

    updateProgress(0.6);

    if (!response.ok) {
      throw new Error(`HTTP ${response.status} - ${response.statusText}`);
    }

    updateProgress(0.9);

    const result: VoiceProcessingResult = await response.json();

    updateProgress(1.0);

    return result;
  } catch (error) {
    throw new Error('Voice processing failed', { cause: error as any });
  }
};
