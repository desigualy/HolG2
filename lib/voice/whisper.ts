// lib/voice/whisper.ts
import { EmotionalState, VoiceProfile } from '@/types/voice';
import { ResonanceVector } from '@/types/soulprint';
import { neurodiverseTime } from '@/utils/neurodiverseTime';
import { cognitiveLoadScore } from '@/lib/utils';
import { applyDyslexiaStyles } from '@/lib/accessibility/applyDyslexiaStyles';
import { ToneEngine } from '@/lib/tone';
import { SoulprintState } from '@/types/soulprint';

// Constants for neurodiverse voice processing
const DEFAULT_SAMPLE_RATE = 16000;
const MAX_SPEECH_DURATION = 30000; // 30 seconds
const MIN_VOLUME_THRESHOLD = 0.02;
const EMOTIONAL_BUFFER_SIZE = 5;
const PACING_FACTORS = {
  ADHD: 1.3,
  DYSLEXIA: 0.8,
  AUTISM: 0.9,
  DEFAULT: 1.0,
};

/**
 * Core Voice Processing Service with Emotional Intelligence
 */
export class Whisper {
  private audioContext: AudioContext | null = null;
  private mediaStream: MediaStream | null = null;
  private processor: ScriptProcessorNode | null = null;
  private isRecording = false;
  private audioChunks: Float32Array[] = [];
  private emotionalBuffer: EmotionalState[] = [];
  private toneEngine = new ToneEngine();
  private userProfile: VoiceProfile;
  private onSpeechRecognized: (text: string, emotion: EmotionalState) => void;
  private onDistressDetected: () => void;

  constructor(
    userProfile: VoiceProfile,
    onSpeechRecognized: (text: string, emotion: EmotionalState) => void,
    onDistressDetected: () => void,
  ) {
    this.userProfile = userProfile;
    this.onSpeechRecognized = onSpeechRecognized;
    this.onDistressDetected = onDistressDetected;
  }

  /**
   * Initializes voice processing with emotional attunement
   */
  async init(): Promise<void> {
    try {
      this.audioContext = new (window.AudioContext ||
        (window as any).webkitAudioContext)();
      this.mediaStream = await navigator.mediaDevices.getUserMedia({
        audio: true,
      });

      // Apply neurodiverse-friendly settings
      this.applyAccessibilitySettings();
    } catch (error) {
      console.error('Voice initialization failed', error);
      throw new Error('VOICE_PERMISSION_DENIED');
    }
  }

  /**
   * Starts voice recording with emotional monitoring
   */
  startRecording(): void {
    if (!this.audioContext || !this.mediaStream || this.isRecording) return;

    try {
      this.isRecording = true;
      this.audioChunks = [];
      this.emotionalBuffer = [];

      const source = this.audioContext.createMediaStreamSource(
        this.mediaStream,
      );
      this.processor = this.audioContext.createScriptProcessor(4096, 1, 1);

      source.connect(this.processor);
      this.processor.connect(this.audioContext.destination);

      this.processor.onaudioprocess = (event) => {
        const audioData = event.inputBuffer.getChannelData(0);
        this.processAudioChunk(audioData);
      };

      // Auto-stop safety
      setTimeout(() => this.stopRecording(), MAX_SPEECH_DURATION);
    } catch (error) {
      console.error('Recording start failed', error);
      this.isRecording = false;
      throw new Error('RECORDING_START_FAILED');
    }
  }

  /**
   * Stops recording and processes captured speech
   */
  async stopRecording(): Promise<void> {
    if (!this.isRecording || !this.processor) return;

    try {
      this.processor.disconnect();
      this.processor.onaudioprocess = null;
      this.processor = null;
      this.isRecording = false;

      const combinedAudio = this.combineAudioChunks();
      const text = await this.transcribeAudio(combinedAudio);
      const emotion = this.calculateAverageEmotion();

      this.onSpeechRecognized(text, emotion);
    } catch (error) {
      console.error('Recording processing failed', error);
      throw new Error('SPEECH_PROCESSING_FAILED');
    }
  }

  /**
   * Synthesizes speech with emotional resonance
   */
  async speak(
    text: string,
    targetEmotion: EmotionalState,
    soulprint?: SoulprintState,
  ): Promise<void> {
    if (!window.speechSynthesis) {
      throw new Error('SPEECH_SYNTHESIS_UNAVAILABLE');
    }

    return new Promise((resolve, reject) => {
      try {
        // Apply emotional tone adjustment
        const adjustedText = this.toneEngine.adjustTone(
          text,
          targetEmotion,
          soulprint,
        );

        const utterance = new SpeechSynthesisUtterance(adjustedText);

        // Apply voice profile settings
        utterance.voice = this.selectVoice();
        utterance.rate = this.calculateSpeakingRate();
        utterance.pitch = this.calculatePitch(targetEmotion);
        utterance.volume = this.calculateVolume();

        // Apply neurodiverse pacing
        this.applySpeechPacing(utterance);

        utterance.onend = () => resolve();
        utterance.onerror = (event) => {
          console.error('Speech synthesis error', event);
          reject(new Error('SPEECH_SYNTHESIS_FAILED'));
        };

        window.speechSynthesis.speak(utterance);
      } catch (error) {
        reject(error);
      }
    });
  }

  /**
   * Processes audio chunks with emotional analysis
   */
  private processAudioChunk(audioData: Float32Array): void {
    // Save audio for later transcription
    this.audioChunks.push(new Float32Array(audioData));

    // Analyze emotional characteristics
    const emotion = this.analyzeAudioEmotion(audioData);
    this.emotionalBuffer.push(emotion);

    // Maintain fixed buffer size
    if (this.emotionalBuffer.length > EMOTIONAL_BUFFER_SIZE) {
      this.emotionalBuffer.shift();
    }

    // Check for distress patterns
    if (this.detectDistressPattern(emotion)) {
      this.onDistressDetected();
    }
  }

  /**
   * Analyzes emotional characteristics from audio
   */
  private analyzeAudioEmotion(audioData: Float32Array): EmotionalState {
    // Calculate volume characteristics
    let sum = 0;
    let max = 0;
    let zeroCrossings = 0;

    for (let i = 0; i < audioData.length; i++) {
      const value = Math.abs(audioData[i]);
      sum += value;
      if (value > max) max = value;
      if (i > 0 && audioData[i] * audioData[i - 1] < 0) zeroCrossings++;
    }

    const volume = sum / audioData.length;
    const pitch = zeroCrossings / audioData.length;

    // Calculate emotional metrics
    return {
      valence: this.calculateValence(volume, pitch),
      arousal: this.calculateArousal(volume, pitch),
      dominance: this.calculateDominance(volume, max),
      cognitiveLoad: 0,
      emotionalEntropy: 0,
    };
  }

  /**
   * Combines audio chunks into a single buffer
   */
  private combineAudioChunks(): Float32Array {
    const totalLength = this.audioChunks.reduce(
      (sum, chunk) => sum + chunk.length,
      0,
    );
    const combined = new Float32Array(totalLength);

    let offset = 0;
    for (const chunk of this.audioChunks) {
      combined.set(chunk, offset);
      offset += chunk.length;
    }

    return combined;
  }

  /**
   * Transcribes audio using Web Speech API with fallback
   */
  private async transcribeAudio(audioData: Float32Array): Promise<string> {
    return new Promise((resolve, reject) => {
      if (
        !('webkitSpeechRecognition' in window) &&
        !('SpeechRecognition' in window)
      ) {
        reject(new Error('SPEECH_RECOGNITION_UNAVAILABLE'));
        return;
      }

      try {
        const SpeechRecognition =
          (window as any).SpeechRecognition ||
          (window as any).webkitSpeechRecognition;
        const recognition = new SpeechRecognition();

        // Configure for neurodiverse users
        recognition.continuous = false;
        recognition.interimResults = false;
        recognition.maxAlternatives = 1;
        recognition.lang = this.userProfile.language || 'en-US';

        // Create audio blob for processing
        const audioBlob = this.float32ToWav(audioData);
        const audioUrl = URL.createObjectURL(audioBlob);
        const audio = new Audio(audioUrl);

        recognition.onresult = (event: any) => {
          const result = event.results[0][0].transcript;
          URL.revokeObjectURL(audioUrl);
          resolve(result);
        };

        recognition.onerror = (event: any) => {
          console.error('Recognition error', event.error);
          URL.revokeObjectURL(audioUrl);
          reject(new Error('SPEECH_RECOGNITION_ERROR'));
        };

        // Start recognition
        recognition.start();
        audio.play().catch(() => recognition.stop());
      } catch (error) {
        reject(error);
      }
    });
  }

  /**
   * Converts Float32Array to WAV blob
   */
  private float32ToWav(buffer: Float32Array): Blob {
    const numChannels = 1;
    const sampleRate = this.audioContext?.sampleRate || DEFAULT_SAMPLE_RATE;
    const format = 3; // Float32
    const bitDepth = 32;

    const bytesPerSample = bitDepth / 8;
    const blockAlign = numChannels * bytesPerSample;

    const dataLength = buffer.length * bytesPerSample;
    const bufferLength = 44 + dataLength;
    const arrayBuffer = new ArrayBuffer(bufferLength);
    const view = new DataView(arrayBuffer);

    // Write WAV header
    this.writeString(view, 0, 'RIFF');
    view.setUint32(4, 36 + dataLength, true);
    this.writeString(view, 8, 'WAVE');
    this.writeString(view, 12, 'fmt ');
    view.setUint32(16, 16, true); // fmt chunk size
    view.setUint16(20, format, true); // float format
    view.setUint16(22, numChannels, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * blockAlign, true); // byte rate
    view.setUint16(32, blockAlign, true);
    view.setUint16(34, bitDepth, true);
    this.writeString(view, 36, 'data');
    view.setUint32(40, dataLength, true);

    // Write audio data
    const floatView = new Float32Array(arrayBuffer, 44);
    for (let i = 0; i < buffer.length; i++) {
      floatView[i] = buffer[i];
    }

    return new Blob([view], { type: 'audio/wav' });
  }

  /**
   * Writes string to DataView
   */
  private writeString(view: DataView, offset: number, str: string): void {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  }

  /**
   * Calculates average emotion from buffer
   */
  private calculateAverageEmotion(): EmotionalState {
    if (this.emotionalBuffer.length === 0) {
      return {
        valence: 0,
        arousal: 0,
        dominance: 0,
        cognitiveLoad: 0,
        emotionalEntropy: 0,
      };
    }

    const sum = this.emotionalBuffer.reduce(
      (acc, emotion) => ({
        valence: acc.valence + emotion.valence,
        arousal: acc.arousal + emotion.arousal,
        dominance: acc.dominance + emotion.dominance,
        cognitiveLoad: 0,
        emotionalEntropy: 0,
      }),
      {
        valence: 0,
        arousal: 0,
        dominance: 0,
        cognitiveLoad: 0,
        emotionalEntropy: 0,
      },
    );

    return {
      valence: sum.valence / this.emotionalBuffer.length,
      arousal: sum.arousal / this.emotionalBuffer.length,
      dominance: sum.dominance / this.emotionalBuffer.length,
      cognitiveLoad: 0,
      emotionalEntropy: 0,
    };
  }

  /**
   * Applies accessibility settings for neurodiverse users
   */
  private applyAccessibilitySettings(): void {
    // Apply dyslexia-friendly styles to all UI elements
    if (this.userProfile.needs?.dyslexia) {
      // Enable dyslexia styles globally using the canonical helper
      applyDyslexiaStyles(true);
    }

    // Configure reduced motion for autistic users
    if (this.userProfile.needs?.autism) {
      document.documentElement.style.setProperty(
        '--animation-speed',
        '0.5',
      );
    }
  }

  /**
   * Selects appropriate voice based on user profile
   */
  private selectVoice(): SpeechSynthesisVoice {
    const voices = window.speechSynthesis.getVoices();
    const preferred =
      this.userProfile.preferredVoice || 'Google UK English Female';

    // Find exact match
    const exactMatch = voices.find((v) => v.name === preferred);
    if (exactMatch) return exactMatch;

    // Find by language
    const langMatch = voices.find(
      (v) => v.lang === this.userProfile.language,
    );
    if (langMatch) return langMatch;

    // Default to first available voice
    return voices[0] || null;
  }

  /**
   * Calculates speaking rate based on cognitive needs
   */
  private calculateSpeakingRate(): number {
    const baseRate = 1.0;
    let factor = PACING_FACTORS.DEFAULT;

    if (this.userProfile.needs) {
      if (this.userProfile.needs.ADHD) factor = PACING_FACTORS.ADHD;
      else if (this.userProfile.needs.dyslexia)
        factor = PACING_FACTORS.DYSLEXIA;
      else if (this.userProfile.needs.autism)
        factor = PACING_FACTORS.AUTISM;
    }

    return baseRate * factor;
  }

  /**
   * Applies neurodiverse-friendly speech pacing
   */
  private applySpeechPacing(utterance: SpeechSynthesisUtterance): void {
    const text = utterance.text;
    const wordCount = text.split(' ').length;

    // Add pauses for complex sentences
    if (wordCount > 12 && cognitiveLoadScore(text) > 0.4) {
      const words = text.split(' ');
      const pausePosition = Math.floor(words.length * 0.4);

      words.splice(pausePosition, 0, '...');
      utterance.text = words.join(' ');
    }
  }

  /**
   * Calculates pitch based on target emotion
   */
  private calculatePitch(targetEmotion: EmotionalState): number {
    // Base pitch range: 0.5 (low) to 2.0 (high)
    const basePitch = 1.0;

    // Higher arousal = higher pitch
    const pitchMod = targetEmotion.arousal * 0.5;

    // Higher dominance = lower pitch
    const dominanceMod = -targetEmotion.dominance * 0.3;

    return Math.min(
      2.0,
      Math.max(0.5, basePitch + pitchMod + dominanceMod),
    );
  }

  /**
   * Calculates volume based on user profile
   */
  private calculateVolume(): number {
    return this.userProfile.volumePreference || 1.0;
  }

  /**
   * Calculates emotional valence from audio characteristics
   */
  private calculateValence(volume: number, pitch: number): number {
    // Higher pitch + moderate volume = positive valence
    return Math.min(
      1,
      Math.max(
        -1,
        pitch * 1.5 - Math.abs(volume - 0.3) * 2,
      ),
    );
  }

  /**
   * Calculates emotional arousal from audio characteristics
   */
  private calculateArousal(volume: number, pitch: number): number {
    // Higher volume + higher pitch = higher arousal
    return Math.min(
      1,
      Math.max(-1, volume * 2 + pitch * 0.8 - 0.5),
    );
  }

  /**
   * Calculates emotional dominance from audio characteristics
   */
  private calculateDominance(volume: number, peak: number): number {
    // Higher peak volume = higher dominance
    return Math.min(1, Math.max(-1, peak * 1.5 - 0.3));
  }

  /**
   * Detects distress patterns in voice characteristics
   */
  private detectDistressPattern(emotion: EmotionalState): boolean {
    // Distress pattern: high arousal + negative valence
    return emotion.arousal > 0.7 && emotion.valence < -0.5;
  }
}

/**
 * Neurodiverse Voice Helper Functions
 */

/**
 * Initializes speech synthesis with neurodiverse defaults
 */
export async function initSpeechSynthesis(): Promise<void> {
  return new Promise((resolve) => {
    if (window.speechSynthesis.getVoices().length > 0) {
      resolve();
    } else {
      window.speechSynthesis.onvoiceschanged = () => resolve();
    }
  });
}

/**
 * Creates a calming voice profile
 */
export function createCalmingProfile(): VoiceProfile {
  return {
    language: 'en-US',
    volumePreference: 0.8,
    preferredVoice: 'Google UK English Female',
    needs: {
      cognitiveLoad: true,
      reducedStimuli: true,
    },
  };
}

/**
 * Creates a high-clarity voice profile
 */
export function createHighClarityProfile(): VoiceProfile {
  return {
    language: 'en-US',
    volumePreference: 1.0,
    preferredVoice: 'Microsoft David Desktop',
    needs: {
      dyslexia: true,
      auditoryProcessing: true,
    },
  };
}

// Test Utilities ==================================================
export const TestWhisperTools = {
  mockAudioBuffer: (length: number = 4096): Float32Array => {
    const buffer = new Float32Array(length);
    for (let i = 0; i < length; i++) {
      buffer[i] = Math.sin(i * 0.1) * 0.5; // Simple sine wave
    }
    return buffer;
  },

  mockEmotionalState: (): EmotionalState => ({
    valence: Math.random() * 2 - 1,
    arousal: Math.random() * 2 - 1,
    dominance: Math.random() * 2 - 1,
    cognitiveLoad: 0,
    emotionalEntropy: 0,
  }),

  createTestProfile: (): VoiceProfile => ({
    language: 'en-US',
    volumePreference: 0.9,
    needs: {
      dyslexia: true,
    },
  }),
};
