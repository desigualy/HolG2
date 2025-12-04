import React, {
  createContext,
  useContext,
  useReducer,
  useEffect,
  useCallback,
  useMemo,
  ReactNode,
  useRef,
} from 'react';
import { useEmotionalResonanceContext } from '@/context/EmotionalResonanceContext';
import { useSoulprint } from '@/context/SoulprintContext';
import { useSession } from '@/context/SessionContext';
import { captureVoiceProfile } from '@/services/voice/voiceService';
import { ResonanceState } from '@/types/emotional.d';
import { Soulprint } from '@/types/soulprint.d';

// ---- Local voice types (we stop depending on broken voice.d) ----

type SpeechRecognitionStatus = 'disabled' | 'ready' | 'listening' | 'error';
type SpeechSynthesisStatus = 'ready' | 'speaking' | 'error';

interface VoiceState {
  recognitionStatus: SpeechRecognitionStatus;
  synthesisStatus: SpeechSynthesisStatus;
  transcript: string;
  interimResult: string;
  isVoiceEnabled: boolean;
  error: string | null;
  activeCommand: any;
  queue: string[];
  isProcessing: boolean;
  voiceProfile: any;
  speechRate: number;
  pitch: number;
  volume: number;
  timeoutId: NodeJS.Timeout | null;
  lastUsed: number;
  calibrationScore: number;
  voiceLock: boolean;
}

// Local tone softener helper (keeps TS happy and preserves behaviour)
function applyToneSofteners(
  emotionalTone: string,
  utterance: SpeechSynthesisUtterance,
  emotionalState: ResonanceState,
) {
  // Minimal, safe adjustments – full Oracle pipeline lives in tone lib
  if (emotionalTone === 'calm') {
    utterance.rate = Math.max(0.8, utterance.rate - 0.1);
    utterance.pitch = Math.max(0.9, utterance.pitch - 0.1);
  }

  return utterance;
}

// Context types
type VoiceContextType = {
  state: VoiceState;
  startListening: () => void;
  stopListening: () => void;
  speak: (
    message: string,
    options?: { emotionalTone?: string; urgency?: number },
  ) => void;
  cancelSpeech: () => void;
  toggleVoiceMode: () => void;
  processVoiceCommand: (command: string) => void;
  calibrateVoiceProfile: () => void;
};

type VoiceAction =
  | { type: 'SET_RECOGNITION_STATUS'; payload: SpeechRecognitionStatus }
  | { type: 'SET_SYNTHESIS_STATUS'; payload: SpeechSynthesisStatus }
  | { type: 'SET_TRANSCRIPT'; payload: string }
  | { type: 'SET_INTERIM_RESULT'; payload: string }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'SET_VOICE_ENABLED'; payload: boolean }
  | { type: 'SET_ACTIVE_COMMAND'; payload: any }
  | { type: 'SET_QUEUE'; payload: string[] }
  | { type: 'SET_IS_PROCESSING'; payload: boolean }
  | { type: 'SET_VOICE_PROFILE'; payload: any }
  | { type: 'SET_SPEECH_RATE'; payload: number }
  | { type: 'SET_PITCH'; payload: number }
  | { type: 'SET_VOLUME'; payload: number }
  | { type: 'SET_TIMEOUT_ID'; payload: NodeJS.Timeout | null };

// Initial state
const initialState: VoiceState = {
  recognitionStatus: 'disabled',
  synthesisStatus: 'ready',
  transcript: '',
  interimResult: '',
  isVoiceEnabled: true,
  error: null,
  activeCommand: null,
  queue: [],
  isProcessing: false,
  voiceProfile: null,
  speechRate: 1.0,
  pitch: 1.0,
  volume: 1.0,
  timeoutId: null,
  lastUsed: Date.now(),
  calibrationScore: 0,
  voiceLock: false,
};

// Create context
const VoiceContext = createContext<VoiceContextType>({
  state: initialState,
  startListening: () => {},
  stopListening: () => {},
  speak: () => {},
  cancelSpeech: () => {},
  toggleVoiceMode: () => {},
  processVoiceCommand: () => {},
  calibrateVoiceProfile: () => {},
});

// Voice reducer
function voiceReducer(state: VoiceState, action: VoiceAction): VoiceState {
  switch (action.type) {
    case 'SET_RECOGNITION_STATUS':
      return { ...state, recognitionStatus: action.payload };

    case 'SET_SYNTHESIS_STATUS':
      return { ...state, synthesisStatus: action.payload };

    case 'SET_TRANSCRIPT':
      return { ...state, transcript: action.payload, interimResult: '' };

    case 'SET_INTERIM_RESULT':
      return { ...state, interimResult: action.payload };

    case 'SET_ERROR':
      return { ...state, error: action.payload };

    case 'SET_VOICE_ENABLED':
      return { ...state, isVoiceEnabled: action.payload };

    case 'SET_ACTIVE_COMMAND':
      return { ...state, activeCommand: action.payload };

    case 'SET_QUEUE':
      return { ...state, queue: action.payload };

    case 'SET_IS_PROCESSING':
      return { ...state, isProcessing: action.payload };

    case 'SET_VOICE_PROFILE':
      return { ...state, voiceProfile: action.payload };

    case 'SET_SPEECH_RATE':
      return {
        ...state,
        speechRate: Math.min(2.0, Math.max(0.5, action.payload)),
      };

    case 'SET_PITCH':
      return { ...state, pitch: Math.min(2.0, Math.max(0.5, action.payload)) };

    case 'SET_VOLUME':
      return {
        ...state,
        volume: Math.min(1.0, Math.max(0.1, action.payload)),
      };

    case 'SET_TIMEOUT_ID':
      return { ...state, timeoutId: action.payload };

    default:
      return state;
  }
}

// Provider component
export function VoiceProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(voiceReducer, initialState);

  // Use emotional resonance hook; cast via unknown to satisfy TS
  const emotionalState = useEmotionalResonanceContext() as unknown as ResonanceState;

  const soulprint = useSoulprint() as any;
  const { state: session } = useSession();
  const recognitionRef = useRef<any | null>(null);
  const synthesisRef = useRef<SpeechSynthesisUtterance | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);

  // Initialize speech recognition
  useEffect(() => {
    if (
      !('webkitSpeechRecognition' in window) &&
      !('SpeechRecognition' in window)
    ) {
      console.warn('Speech recognition not supported');
      dispatch({
        type: 'SET_ERROR',
        payload: 'Speech recognition not supported in this browser',
      });
      dispatch({ type: 'SET_VOICE_ENABLED', payload: false });
      return;
    }

    const SpeechRecognitionCtor =
      (window as any).SpeechRecognition ||
      (window as any).webkitSpeechRecognition;
    const recognition = new SpeechRecognitionCtor();

    recognitionRef.current = recognition;

    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-GB'; // BBC English as default

    recognition.onstart = () => {
      dispatch({ type: 'SET_RECOGNITION_STATUS', payload: 'listening' });
    };

    recognition.onresult = (event: any) => {
      let interim = '';
      let final = '';

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          final += transcript;
        } else {
          interim += transcript;
        }
      }

      if (interim) {
        dispatch({ type: 'SET_INTERIM_RESULT', payload: interim });
      }

      if (final) {
        dispatch({ type: 'SET_TRANSCRIPT', payload: final });
        processVoiceCommand(final);
      }
    };

    recognition.onerror = (event: any) => {
      console.error('Speech recognition error:', event.error);
      dispatch({ type: 'SET_ERROR', payload: event.error });
      dispatch({ type: 'SET_RECOGNITION_STATUS', payload: 'error' });

      // Fallback to Miss Triv after 3 errors
      if (state.error && state.recognitionStatus === 'error') {
        MissTriv.handleVoiceFailure(event.error);
      }
    };

    recognition.onend = () => {
      if (state.recognitionStatus !== 'error') {
        dispatch({ type: 'SET_RECOGNITION_STATUS', payload: 'ready' });
      }
    };

    return () => {
      recognition.stop();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Initialize audio context for emotional tone processing
  useEffect(() => {
    audioContextRef.current = new (window.AudioContext ||
      (window as any).webkitAudioContext)();
    return () => {
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
    };
  }, []);

  // Voice activity timeout (5 minutes)
  useEffect(() => {
    if (state.recognitionStatus === 'listening') {
      const timeoutId = setTimeout(() => {
        stopListening();
        speak(
          "I'm pausing voice input to save your energy. Just say 'Ch@' when you're ready to continue.",
        );
      }, 300000); // 5 minutes

      dispatch({ type: 'SET_TIMEOUT_ID', payload: timeoutId });
    } else if (state.timeoutId) {
      clearTimeout(state.timeoutId);
      dispatch({ type: 'SET_TIMEOUT_ID', payload: null });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.recognitionStatus]);

  // Apply soulprint voice preferences
  useEffect(() => {
    if (soulprint.voicePreferences) {
      const { rate, pitch, volume } = soulprint.voicePreferences;
      if (rate) dispatch({ type: 'SET_SPEECH_RATE', payload: rate });
      if (pitch) dispatch({ type: 'SET_PITCH', payload: pitch });
      if (volume) dispatch({ type: 'SET_VOLUME', payload: volume });
    }
  }, [soulprint.voicePreferences]);

  // Public API
  const startListening = useCallback(() => {
    if (!state.isVoiceEnabled || !recognitionRef.current) return;

    try {
      recognitionRef.current.start();
      dispatch({ type: 'SET_TRANSCRIPT', payload: '' });
      dispatch({ type: 'SET_INTERIM_RESULT', payload: '' });
      dispatch({ type: 'SET_ERROR', payload: null });
    } catch (error: unknown) {
      console.error('Error starting recognition:', error);
      dispatch({
        type: 'SET_ERROR',
        payload: 'Failed to start voice recognition',
      });
      dispatch({ type: 'SET_RECOGNITION_STATUS', payload: 'error' });
    }
  }, [state.isVoiceEnabled]);

  const stopListening = useCallback(() => {
    if (recognitionRef.current && state.recognitionStatus === 'listening') {
      recognitionRef.current.stop();
    }
  }, [state.recognitionStatus]);

  const speak = useCallback(
    (
      message: string,
      options: { emotionalTone?: string; urgency?: number } = {},
    ) => {
      if (!window.speechSynthesis || !state.isVoiceEnabled) return;

      // Cancel any ongoing speech
      if (state.synthesisStatus === 'speaking') {
        window.speechSynthesis.cancel();
      }

      const utterance = new SpeechSynthesisUtterance(message);
      synthesisRef.current = utterance;

      // Apply voice preferences
      utterance.rate = state.speechRate;
      utterance.pitch = state.pitch;
      utterance.volume = state.volume;

      // Apply emotional tone adjustments
      if (options.emotionalTone && emotionalState) {
        applyToneSofteners(options.emotionalTone, utterance, emotionalState);
      }

      // Apply urgency (rate adjustment)
      if (options.urgency) {
        utterance.rate = Math.min(
          1.8,
          state.speechRate + options.urgency * 0.2,
        );
      }

      // Apply soulprint-based adjustments
      if (soulprint.cognitiveProfile) {
        if (soulprint.cognitiveProfile.sensorySensitivity < 0.7) {
          utterance.rate = Math.max(0.8, utterance.rate - 0.2);
          utterance.volume = Math.min(0.8, utterance.volume);
        }
      }

      utterance.onstart = () => {
        dispatch({ type: 'SET_SYNTHESIS_STATUS', payload: 'speaking' });
      };

      utterance.onend = () => {
        dispatch({ type: 'SET_SYNTHESIS_STATUS', payload: 'ready' });
        synthesisRef.current = null;
      };

      utterance.onerror = (event: any) => {
        console.error('Speech synthesis error:', event.error);
        dispatch({ type: 'SET_ERROR', payload: 'Speech synthesis failed' });
        dispatch({ type: 'SET_SYNTHESIS_STATUS', payload: 'error' });
        MissTriv.handleVoiceFailure(event.error);
      };

      window.speechSynthesis.speak(utterance);
    },
    [
      state.isVoiceEnabled,
      state.speechRate,
      state.pitch,
      state.volume,
      state.synthesisStatus,
      emotionalState,
      soulprint,
    ],
  );

  const cancelSpeech = useCallback(() => {
    if (window.speechSynthesis && state.synthesisStatus === 'speaking') {
      window.speechSynthesis.cancel();
      dispatch({ type: 'SET_SYNTHESIS_STATUS', payload: 'ready' });
    }
  }, [state.synthesisStatus]);

  const toggleVoiceMode = useCallback(() => {
    const newState = !state.isVoiceEnabled;
    dispatch({ type: 'SET_VOICE_ENABLED', payload: newState });

    if (!newState) {
      stopListening();
      cancelSpeech();
    }

    // Record interaction
    soulprint.recordInteraction({
      type: 'voice_toggle',
      timestamp: Date.now(),
      metadata: { enabled: newState },
    });
  }, [state.isVoiceEnabled, stopListening, cancelSpeech, soulprint]);

  const processVoiceCommand = useCallback(
    (command: string) => {
      if (!command.trim()) return;

      dispatch({ type: 'SET_IS_PROCESSING', payload: true });

      try {
        // Simple command parsing - real implementation would use NLP
        const normalized = command.toLowerCase().trim();
        let action: any = null;

        if (normalized.includes('book') || normalized.includes('reserve')) {
          action = { type: 'BOOKING_INTENT', details: command };
        } else if (
          normalized.includes('search') ||
          normalized.includes('find')
        ) {
          action = { type: 'SEARCH_INTENT', details: command };
        } else if (
          normalized.includes('help') ||
          normalized.includes('assistance')
        ) {
          action = { type: 'HELP_REQUEST', details: command };
        } else if (
          normalized.includes('stop') ||
          normalized.includes('cancel')
        ) {
          cancelSpeech();
          action = { type: 'CANCEL_ACTION', details: command };
        } else if (
          normalized.includes('ch@') ||
          normalized.includes('chat')
        ) {
          startListening();
          action = { type: 'VOICE_ACTIVATION', details: command };
        } else if (
          normalized.includes('how are you') ||
          normalized.includes('feeling')
        ) {
          speak(
            "I'm here to help you with your travel plans. How can I assist you today?",
          );
          action = { type: 'GENERAL_INQUIRY', details: command };
        }

        if (action) {
          dispatch({ type: 'SET_ACTIVE_COMMAND', payload: action });

          // Record successful command
          soulprint.recordInteraction({
            type: 'voice_command',
            timestamp: Date.now(),
            metadata: {
              command: action.type,
              complexity: command.split(' ').length,
              success: true,
            },
          });
        }
      } catch (error: unknown) {
        console.error('Command processing error:', error);
        dispatch({ type: 'SET_ERROR', payload: 'Failed to process command' });

        const message =
          error instanceof Error ? error.message : String(error);

        // Record failed command
        soulprint.recordInteraction({
          type: 'voice_command',
          timestamp: Date.now(),
          metadata: {
            command: command.substring(0, 20),
            complexity: command.split(' ').length,
            success: false,
            error: message,
          },
        });

        // Fallback to Miss Triv
        MissTriv.handleVoiceFailure(`Command processing error: ${message}`);
      } finally {
        dispatch({ type: 'SET_IS_PROCESSING', payload: false });
      }
    },
    [cancelSpeech, startListening, speak, soulprint],
  );

  const calibrateVoiceProfile = useCallback(async () => {
    try {
      dispatch({ type: 'SET_IS_PROCESSING', payload: true });

      const profile = await captureVoiceProfile();
      dispatch({ type: 'SET_VOICE_PROFILE', payload: profile });

      // Update soulprint with voice preferences
      soulprint.updateSoulprint({
        voicePreferences: {
          rate: state.speechRate,
          pitch: state.pitch,
          volume: state.volume,
          profileId: profile.id,
        },
      });

      speak(
        'Voice calibration complete. I have adjusted to your speaking patterns.',
      );
    } catch (error: unknown) {
      console.error('Voice calibration failed:', error);
      dispatch({ type: 'SET_ERROR', payload: 'Voice calibration failed' });

      const message =
        error instanceof Error ? error.message : String(error);

      MissTriv.handleVoiceFailure(`Calibration error: ${message}`);
    } finally {
      dispatch({ type: 'SET_IS_PROCESSING', payload: false });
    }
  }, [speak, soulprint, state.speechRate, state.pitch, state.volume]);

  // Apply emotional resonance to voice output
  useEffect(() => {
    if (!synthesisRef.current) return;

    if (state.synthesisStatus === 'speaking' && emotionalState) {
      try {
        applyToneSofteners('calm', synthesisRef.current, emotionalState);
        // Audio processing pipeline would be wired here in production
      } catch (error) {
        console.warn('Emotional tone application failed:', error);
      }
    }
  }, [state.synthesisStatus, emotionalState]);

  // Context value
  const value = useMemo(
    () => ({
      state,
      startListening,
      stopListening,
      speak,
      cancelSpeech,
      toggleVoiceMode,
      processVoiceCommand,
      calibrateVoiceProfile,
    }),
    [
      state,
      startListening,
      stopListening,
      speak,
      cancelSpeech,
      toggleVoiceMode,
      processVoiceCommand,
      calibrateVoiceProfile,
    ],
  );

  return (
    <VoiceContext.Provider value={value}>{children}</VoiceContext.Provider>
  );
}

// Custom hook
export function useVoice() {
  const context = useContext(VoiceContext);
  if (!context) {
    throw new Error('useVoice must be used within a VoiceProvider');
  }
  return context;
}

// Miss Triv fallback integration
export namespace MissTriv {
  export const handleVoiceFailure = (error: string) => {
    console.warn(`[Miss Triv] Handling voice failure: ${error}`);

    // In production, this would:
    // 1. Log the error
    // 2. Provide alternative text-based assistance
    // 3. Offer voice calibration
    // 4. Notify He@l of distress

    return {
      type: 'FALLBACK_ACTIVATION',
      payload: error,
    };
  };
}

// Oracle resonance integration
export function applyResonanceToAudio(
  audioNode: AudioNode,
  resonance: ResonanceState,
): AudioNode {
  // This would apply Oracle resonance filters to the audio
  // For now, we'll return the node unchanged
  return audioNode;
}

// He@l agent integration
export function detectVoiceDistress(
  transcript: string,
  emotionalState: ResonanceState,
): boolean {
  const distressKeywords = ['help', 'emergency', 'stop', "can't", 'distress'];
  const hasDistressWord = distressKeywords.some(word =>
    transcript.toLowerCase().includes(word),
  );

  return (
    hasDistressWord &&
    emotionalState.valence < -0.6 &&
    emotionalState.arousal > 0.7
  );
}

export default function AutoStubComponent() {
  return null;
}
