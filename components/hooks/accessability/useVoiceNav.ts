import {
  useState,
  useEffect,
  useCallback,
  useRef,
  useMemo,
  Dispatch,
  SetStateAction,
} from 'react';
import { useSession } from '@/context/SessionContext';
import { useSoulprint } from '@/context/SoulprintContext';
import { useEmotionalResonanceContext } from '@/context/EmotionalResonanceContext';
import { applyCognitiveThrottling } from '@/utils/cognitiveLoadMetrics';
import { storeNavigationPreference } from '@/services/accessibility/accessibilityService';
import { useVoiceProcessing } from '@/hooks/voice/useVoiceProcessing';
import { ResonanceState } from '@/types/emotional.d';

// ---- Local type definitions (replacing missing /types/voice.d) ----

export interface VoiceNavConfig {
  enabled: boolean;
  confirmationRequired: boolean;
  confirmationDelay: number; // ms
  executionDelay: number; // ms
  timeout: number; // ms
  maxCommandsPerMinute: number;
  complexityThreshold: number; // Max simultaneous commands
  confidenceThreshold: number;
  feedbackLevel: 'minimal' | 'normal' | 'detailed';
}

export interface VoiceNavCommandHistoryEntry {
  command: string;
  timestamp: number;
  success: boolean;
}

export interface VoiceNavState {
  isActive: boolean;
  lastCommand: string | null;
  pendingCommand: NavigationCommand | null;
  commandHistory: VoiceNavCommandHistoryEntry[];
  customCommands: NavigationCommand[];
  confirmationTimer: ReturnType<typeof setTimeout> | null;
  status: 'idle' | 'processing' | 'executing';
}

export interface NavigationCommand {
  phrase: string;
  action: (
    state: VoiceNavState,
    setState: Dispatch<SetStateAction<VoiceNavState>>,
    speak?: (text: string, options?: SpeakOptions) => void
  ) => void;
  description: string;
  category: 'navigation' | 'system' | 'custom' | string;
  critical?: boolean;
  feedback?: string;
}

export interface SpeakOptions {
  emotionalTone?: 'calm' | 'neutral' | 'excited' | string;
}

// ---- Default configuration ----

const DEFAULT_CONFIG: VoiceNavConfig = {
  enabled: true,
  confirmationRequired: true,
  confirmationDelay: 1500, // ms
  executionDelay: 500, // ms
  timeout: 10000, // ms
  maxCommandsPerMinute: 12,
  complexityThreshold: 3, // Max simultaneous commands
  confidenceThreshold: 0.85,
  feedbackLevel: 'normal', // 'minimal' | 'normal' | 'detailed'
};

// ---- Core navigation commands ----

const CORE_COMMANDS: NavigationCommand[] = [
  {
    phrase: 'go home',
    action: () => {
      if (typeof window !== 'undefined') {
        window.location.href = '/';
      }
    },
    description: 'Navigate to homepage',
    category: 'navigation',
    critical: true,
  },
  {
    phrase: 'go back',
    action: () => {
      if (typeof window !== 'undefined') {
        window.history.back();
      }
    },
    description: 'Navigate back',
    category: 'navigation',
    critical: true,
  },
  {
    phrase: 'go forward',
    action: () => {
      if (typeof window !== 'undefined') {
        window.history.forward();
      }
    },
    description: 'Navigate forward',
    category: 'navigation',
    critical: true,
  },
  {
    phrase: 'confirm',
    action: (state, setState) => {
      if (state.pendingCommand) {
        state.pendingCommand.action(state, setState);
        setState(prev => ({ ...prev, pendingCommand: null }));
      }
    },
    description: 'Confirm pending action',
    category: 'system',
    critical: true,
  },
  {
    phrase: 'cancel',
    action: (_state, setState) => {
      setState(prev => ({ ...prev, pendingCommand: null }));
    },
    description: 'Cancel pending action',
    category: 'system',
    critical: true,
  },
  {
    phrase: 'help',
    action: (_state, setState, speak) => {
      if (speak) {
        speak(
          'Available commands: go home, go back, go forward, confirm, cancel, and custom commands.'
        );
      }
      setState(prev => ({ ...prev, lastCommand: 'help' }));
    },
    description: 'Show available commands',
    category: 'system',
    critical: true,
  },
];

// ---- Helper: basic speech synthesis wrapper ----

function createSpeak(): (text: string, options?: SpeakOptions) => void {
  return (text: string, _options?: SpeakOptions) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const utterance = new SpeechSynthesisUtterance(text);
    // We could tune voice based on `options.emotionalTone` later if needed.
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
  };
}

// ---- Helper: simple voice command analysis (replacement for captureVoiceCommand) ----

interface AnalyzedCommand {
  normalized: string;
  complexity: number;
  confidence: number;
}

function analyzeTranscript(transcript: string): AnalyzedCommand {
  const normalized = transcript.trim().toLowerCase();
  const words = normalized.split(/\s+/).filter(Boolean);
  const complexity = Math.min(3, Math.max(1, Math.ceil(words.length / 3)));
  // Heuristic confidence; a proper model would sit behind this later.
  const confidence = Math.max(0.7, Math.min(0.99, 0.85 + (5 - words.length) * 0.01));

  return {
    normalized,
    complexity,
    confidence,
  };
}

/**
 * Custom hook for voice-based navigation
 *
 * Features:
 * - Core navigation commands (home, back, forward)
 * - Custom command registration
 * - Cognitive load throttling
 * - Emotional state awareness
 * - Command confirmation flow
 * - Usage analytics
 * - Soulprint-based personalization
 * - Feedback customization
 *
 * @param {Partial<VoiceNavConfig>} config - Configuration options
 * @returns {VoiceNavState & helpers} Voice navigation state and methods
 */
const useVoiceNav = (config: Partial<VoiceNavConfig> = {}) => {
  // Merge default and user config
  const fullConfig: VoiceNavConfig = useMemo(
    () => ({
      ...DEFAULT_CONFIG,
      ...config,
    }),
    [config]
  );

  // Real voice hook
  const voice = useVoiceProcessing() as any;
  const transcript: string | null = voice?.transcript ?? null;
  const isProcessing: boolean = !!voice?.isProcessing;

  const speak = useMemo(() => createSpeak(), []);

  const { state: session } = useSession();
  const soulprintContext = useSoulprint();
  const emotionalContext = useEmotionalResonanceContext();

  // FIX 1: stop using emotionalContext.state (doesn't exist) and pull emotionalState off the context via `as any`
  const emotionalState: ResonanceState =
    ((emotionalContext as any)?.emotionalState as ResonanceState) ??
    ({
      valence: 0,
      arousal: 0,
      entropy: 0,
      labels: [],
    } as unknown as ResonanceState);

  const [state, setState] = useState<VoiceNavState>({
    isActive: fullConfig.enabled,
    lastCommand: null,
    pendingCommand: null,
    commandHistory: [],
    customCommands: [],
    confirmationTimer: null,
    status: 'idle',
  });

  const commandRegistry = useRef<NavigationCommand[]>([
    ...CORE_COMMANDS,
    ...state.customCommands,
  ]);

  const commandHistoryRef = useRef<{ command: string; timestamp: number }[]>([]);
  const confirmationTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Update command registry when custom commands change
  useEffect(() => {
    commandRegistry.current = [...CORE_COMMANDS, ...state.customCommands];
  }, [state.customCommands]);

  // Handle voice transcript changes
  useEffect(() => {
    if (!state.isActive || !transcript || isProcessing) return;

    // Clean up previous timers
    if (confirmationTimerRef.current) {
      clearTimeout(confirmationTimerRef.current);
      confirmationTimerRef.current = null;
    }

    const processTranscript = async () => {
      setState(prev => ({ ...prev, status: 'processing' }));

      try {
        const commandData = analyzeTranscript(transcript);

        // Soulprint cognitive profile if available
        const cognitiveProfile = (soulprintContext?.state as any)?.cognitiveProfile;

        // FIX 2: cast emotionalState to `any` so it satisfies the util's ResonanceState shape
        const allowed = applyCognitiveThrottling(
          commandData.complexity,
          emotionalState as any,
          cognitiveProfile
        );

        if (!allowed) {
          speak(
            "Let's take this one step at a time. Which action would you like first?"
          );
          return;
        }

        // Find matching command
        const matchedCommand = findMatchingCommand(
          commandData.normalized,
          commandRegistry.current,
          emotionalState
        );

        if (matchedCommand) {
          handleCommand(matchedCommand, commandData.confidence);
        } else {
          speak(
            `I didn't recognize "${transcript}". Try saying "help" for options.`
          );
        }
      } catch (error) {
        console.error('Voice command processing failed:', error);
        AgentActions.triggerMissTrivFallback('COMMAND_PROCESSING_FAILURE');
      } finally {
        setState(prev => ({ ...prev, status: 'idle' }));
      }
    };

    void processTranscript();
  }, [transcript, state.isActive, isProcessing, emotionalState, soulprintContext, speak]);

  // Register custom commands
  const registerCommand = useCallback(
    (command: NavigationCommand) => {
      // Prevent duplicate commands
      if (
        commandRegistry.current.some(
          c => c.phrase.toLowerCase() === command.phrase.toLowerCase()
        )
      ) {
        console.warn(`Command "${command.phrase}" is already registered`);
        return;
      }

      setState(prev => ({
        ...prev,
        customCommands: [...prev.customCommands, command],
      }));

      // Record in soulprint if supported
      try {
        const recordInteraction = (soulprintContext as any)?.recordInteraction;
        if (typeof recordInteraction === 'function') {
          recordInteraction({
            type: 'voice_command_registration',
            timestamp: Date.now(),
            metadata: {
              command: command.phrase,
              category: command.category,
              sessionId: (session as any)?.id,
            },
          });
        }
      } catch (e) {
        console.warn('Failed to record voice command registration in soulprint:', e);
      }
    },
    [soulprintContext, session]
  );

  // Unregister custom commands
  const unregisterCommand = useCallback((phrase: string) => {
    setState(prev => ({
      ...prev,
      customCommands: prev.customCommands.filter(
        c => c.phrase.toLowerCase() !== phrase.toLowerCase()
      ),
    }));
  }, []);

  // Toggle voice navigation
  const toggleVoiceNav = useCallback(
    (enabled?: boolean) => {
      const newState = enabled !== undefined ? enabled : !state.isActive;
      setState(prev => ({ ...prev, isActive: newState }));

      // Store preference
      storeNavigationPreference('voiceNavEnabled', newState);
      if (typeof window !== 'undefined') {
        window.localStorage.setItem('voiceNavEnabled', String(newState));
      }

      // Provide feedback
      if (newState) {
        speak("Voice navigation is now active. Try saying 'help' to get started.");
      } else {
        speak('Voice navigation is now off.');
      }
    },
    [state.isActive, speak]
  );

  // Find best matching command
  const findMatchingCommand = (
    normalizedTranscript: string,
    commands: NavigationCommand[],
    currentEmotionalState: ResonanceState
  ): NavigationCommand | null => {
    // Exact match
    const exactMatch = commands.find(
      c => c.phrase.toLowerCase() === normalizedTranscript.toLowerCase()
    );
    if (exactMatch) return exactMatch;

    // Fuzzy match (simplified – a proper Levenshtein could go here later)
    const fuzzyMatches = commands.filter(
      c =>
        normalizedTranscript.toLowerCase().includes(c.phrase.toLowerCase()) ||
        c.phrase.toLowerCase().includes(normalizedTranscript.toLowerCase())
    );

    if (fuzzyMatches.length === 1) return fuzzyMatches[0];

    // Contextual matching during high entropy
    if ((currentEmotionalState as any).entropy > 0.7 && fuzzyMatches.length > 0) {
      const critical = fuzzyMatches.find(c => c.critical);
      return critical || fuzzyMatches[0];
    }

    return null;
  };

  // Handle command execution
  const handleCommand = (command: NavigationCommand, confidence: number) => {
    // Check confidence threshold
    if (confidence < fullConfig.confidenceThreshold) {
      speak(`I'm not sure I understood. Did you mean "${command.phrase}"?`);
      return;
    }

    const now = Date.now();
    const recentCommands = commandHistoryRef.current.filter(
      cmd => now - cmd.timestamp < 60_000
    );

    // Check command rate limits
    if (recentCommands.length >= fullConfig.maxCommandsPerMinute) {
      speak("Let's take a break. You've used many commands recently.");
      return;
    }

    // Update command history buffer
    commandHistoryRef.current = [
      ...recentCommands,
      { command: command.phrase, timestamp: now },
    ];

    // Handle critical commands immediately
    if (command.critical) {
      executeCommand(command);
      return;
    }

    // Handle confirmation flow
    if (fullConfig.confirmationRequired && !command.critical) {
      setState(prev => ({
        ...prev,
        pendingCommand: command,
        lastCommand: 'confirmation-pending',
      }));

      speak(
        `Do you want to ${command.description}? Say "confirm" or "cancel".`
      );

      // Set confirmation timeout
      confirmationTimerRef.current = setTimeout(() => {
        speak('Action cancelled due to timeout.');
        setState(prev => ({ ...prev, pendingCommand: null }));
      }, fullConfig.confirmationDelay);

      return;
    }

    // Execute without confirmation
    executeCommand(command);
  };

  // Execute command with proper delays
  const executeCommand = (command: NavigationCommand) => {
    setState(prev => ({
      ...prev,
      lastCommand: command.phrase,
      pendingCommand: null,
      status: 'executing',
    }));

    // Provide feedback based on config
    if (fullConfig.feedbackLevel !== 'minimal') {
      const feedback =
        command.feedback || `Executing: ${command.description}`;
      speak(feedback);
    }

    setTimeout(() => {
      try {
        command.action(state, setState, speak);

        setState(prev => ({
          ...prev,
          commandHistory: [
            ...prev.commandHistory,
            { command: command.phrase, timestamp: Date.now(), success: true },
          ],
        }));
      } catch (error) {
        console.error('Command execution failed:', error);
        speak("Sorry, I couldn't complete that action.");

        setState(prev => ({
          ...prev,
          commandHistory: [
            ...prev.commandHistory,
            { command: command.phrase, timestamp: Date.now(), success: false },
          ],
        }));

        AgentActions.triggerCaptainFailsafe('COMMAND_EXECUTION_FAILURE');
      } finally {
        setState(prev => ({ ...prev, status: 'idle' }));
      }
    }, fullConfig.executionDelay);
  };

  // Apply emotional resonance to voice feedback
  useEffect(() => {
    if (!state.lastCommand || fullConfig.feedbackLevel === 'minimal') return;

    const feedback = getEmotionalFeedback(state.lastCommand, emotionalState);
    if (feedback) {
      speak(feedback, { emotionalTone: 'calm' });
    }
  }, [state.lastCommand, emotionalState, fullConfig.feedbackLevel, speak]);

  // Clean up on unmount
  useEffect(() => {
    return () => {
      if (confirmationTimerRef.current) {
        clearTimeout(confirmationTimerRef.current);
      }
    };
  }, []);

  return {
    ...state,
    registerCommand,
    unregisterCommand,
    toggleVoiceNav,
    commandRegistry: commandRegistry.current,
  };
};

export default useVoiceNav;

// ---- Emotional feedback generator ----

function getEmotionalFeedback(
  command: string | null,
  emotionalState: ResonanceState
): string | null {
  if (!command) return null;

  const entropy = (emotionalState as any).entropy ?? 0;
  const valence = (emotionalState as any).valence ?? 0;

  // High entropy feedback
  if (entropy > 0.7) {
    return "That's done. Would you like to take a break?";
  }

  // Positive reinforcement
  if (valence > 0.5) {
    const encouragements = [
      'Great job!',
      'Well done!',
      "You’re doing wonderfully!",
    ];
    return encouragements[Math.floor(Math.random() * encouragements.length)];
  }

  return null;
}

// ---- Miss Triv + Captain F@il-Safe integration ----

export namespace AgentActions {
  export const triggerMissTrivFallback = (errorCode: string) => {
    console.warn(`[Miss Triv] Handling command failure: ${errorCode}`);
    return {
      type: 'FALLBACK_ACTIVATION',
      payload: errorCode,
    };
  };

  export const triggerCaptainFailsafe = (errorCode: string) => {
    console.warn(`[Captain F@il-Safe] Navigation intervention: ${errorCode}`);
    return {
      type: 'FAILSAFE_ACTIVATION',
      payload: errorCode,
    };
  };
}

// ---- He@l Agent integration ----

export function applyEmotionalCommandThrottling(
  emotionalState: ResonanceState,
  commandComplexity: number
): boolean {
  const valence = (emotionalState as any).valence ?? 0;
  const entropy = (emotionalState as any).entropy ?? 0;

  // Block complex commands during distress
  if (valence < -0.6 && commandComplexity > 1) {
    return false;
  }

  // Limit command rate during high entropy
  if (entropy > 0.8) {
    return commandComplexity === 1;
  }

  return true;
}
