'use client';

import React, {
  createContext,
  useContext,
  useReducer,
  useEffect,
  useCallback,
  useRef,
} from 'react';
import { EmotionalState, ResonanceVector } from '@/types/emotional';
import { useEmotionalResonance } from '@/hooks/emotional/useEmotionalResonance';
import { useVoiceProcessing } from '@/hooks/voice/useVoiceProcessing';
import { useSessionMemory } from '@/hooks/useSessionMemory';
import { v4 as uuidv4 } from 'uuid';

// Ch@ Agent State Types
interface ChAtMessage {
  id: string;
  content: string;
  role: 'user' | 'assistant' | 'system' | 'agent';
  timestamp: number;
  emotionalTone?: string;
  cognitiveLoad?: number;
  source?: 'voice' | 'text' | 'system';
  metadata?: {
    processingTime?: number;
    confidence?: number;
    fallbackUsed?: boolean;
    agentRoute?: string;
  };
}

interface ChAtSession {
  id: string;
  startTime: number;
  lastActivity: number;
  emotionalContext: EmotionalState;
  messageHistory: ChAtMessage[];
  activeRoute: 'ch@' | 'ms-trav-elle' | 'miss-triv' | 'oracle';
  cognitiveLoad: number;
  voiceEnabled: boolean;
  stability: number; // 0-1, how stable the session is
}

interface ChAtState {
  currentSession: ChAtSession | null;
  isListening: boolean;
  isSpeaking: boolean;
  isProcessing: boolean;
  currentTranscript: string;
  emotionalState: EmotionalState;
  cognitiveLoad: number;
  voiceEnabled: boolean;
  lastError: string | null;
  fallbackActive: boolean;
  sessionStability: number;
  resonanceVector: ResonanceVector;
}

type ChAtAction =
  | { type: 'SESSION_START'; payload: { sessionId: string; emotionalContext: EmotionalState } }
  | { type: 'SESSION_UPDATE'; payload: Partial<ChAtSession> }
  | { type: 'SESSION_END' }
  | { type: 'SET_LISTENING'; payload: boolean }
  | { type: 'SET_SPEAKING'; payload: boolean }
  | { type: 'SET_PROCESSING'; payload: boolean }
  | { type: 'SET_TRANSCRIPT'; payload: string }
  | { type: 'ADD_MESSAGE'; payload: ChAtMessage }
  | { type: 'SET_EMOTIONAL_STATE'; payload: EmotionalState }
  | { type: 'SET_COGNITIVE_LOAD'; payload: number }
  | { type: 'SET_VOICE_ENABLED'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'ACTIVATE_FALLBACK' }
  | { type: 'DEACTIVATE_FALLBACK' }
  | { type: 'UPDATE_RESONANCE'; payload: ResonanceVector }
  | { type: 'UPDATE_STABILITY'; payload: number };

// Initial State
const initialState: ChAtState = {
  currentSession: null,
  isListening: false,
  isSpeaking: false,
  isProcessing: false,
  currentTranscript: '',
  emotionalState: {
    id: uuidv4(),
    timestamp: Date.now(),
    dimensions: {
      calmness: 0.8,
      anxiety: 0.1,
      overwhelm: 0.2,
      excitement: 0.3,
      fatigue: 0.1,
    },
    resonanceVector: [0.8, 0.1, 0.2, 0.3, 0.1],
    stability: 0.9,
    metadata: {
      source: 'ch@-initial',
      neurodiversityFactor: 0.3,
    },
  },
  cognitiveLoad: 0.2,
  voiceEnabled: true,
  lastError: null,
  fallbackActive: false,
  sessionStability: 0.9,
  resonanceVector: [0.8, 0.1, 0.2, 0.3, 0.1],
};

// Reducer with Emotional Resonance Logic
function chAtReducer(state: ChAtState, action: ChAtAction): ChAtState {
  switch (action.type) {
    case 'SESSION_START':
      return {
        ...state,
        currentSession: {
          id: action.payload.sessionId,
          startTime: Date.now(),
          lastActivity: Date.now(),
          emotionalContext: action.payload.emotionalContext,
          messageHistory: [],
          activeRoute: 'ch@',
          cognitiveLoad: 0.2,
          voiceEnabled: true,
          stability: 0.9,
        },
        emotionalState: action.payload.emotionalContext,
        lastError: null,
        fallbackActive: false,
      };

    case 'SESSION_UPDATE':
      if (!state.currentSession) return state;
      return {
        ...state,
        currentSession: {
          ...state.currentSession,
          ...action.payload,
          lastActivity: Date.now(),
        },
      };

    case 'SESSION_END':
      return {
        ...initialState,
        emotionalState: state.emotionalState, // Preserve emotional state
        resonanceVector: state.resonanceVector,
      };

    case 'SET_LISTENING':
      return {
        ...state,
        isListening: action.payload,
        isProcessing: action.payload ? false : state.isProcessing,
      };

    case 'SET_SPEAKING':
      return {
        ...state,
        isSpeaking: action.payload,
      };

    case 'SET_PROCESSING':
      return {
        ...state,
        isProcessing: action.payload,
      };

    case 'SET_TRANSCRIPT':
      return {
        ...state,
        currentTranscript: action.payload,
      };

    case 'ADD_MESSAGE':
      if (!state.currentSession) return state;
      return {
        ...state,
        currentSession: {
          ...state.currentSession,
          messageHistory: [...state.currentSession.messageHistory, action.payload],
          lastActivity: Date.now(),
        },
      };

    case 'SET_EMOTIONAL_STATE':
      return {
        ...state,
        emotionalState: action.payload,
        sessionStability: action.payload.stability,
      };

    case 'SET_COGNITIVE_LOAD':
      return {
        ...state,
        cognitiveLoad: Math.min(Math.max(action.payload, 0), 1), // Clamp 0-1
      };

    case 'SET_VOICE_ENABLED':
      return {
        ...state,
        voiceEnabled: action.payload,
      };

    case 'SET_ERROR':
      return {
        ...state,
        lastError: action.payload,
        sessionStability: action.payload ? state.sessionStability * 0.8 : state.sessionStability,
      };

    case 'ACTIVATE_FALLBACK':
      return {
        ...state,
        fallbackActive: true,
        sessionStability: state.sessionStability * 0.7,
      };

    case 'DEACTIVATE_FALLBACK':
      return {
        ...state,
        fallbackActive: false,
      };

    case 'UPDATE_RESONANCE':
      return {
        ...state,
        resonanceVector: action.payload,
      };

    case 'UPDATE_STABILITY':
      return {
        ...state,
        sessionStability: Math.min(Math.max(action.payload, 0), 1),
      };

    default:
      return state;
  }
}

// Context Type
interface ChAtContextType {
  state: ChAtState;
  // Session Management
  startSession: (emotionalContext?: EmotionalState) => void;
  endSession: () => void;
  updateSession: (updates: Partial<ChAtSession>) => void;

  // Voice Interface
  startListening: () => void;
  stopListening: () => void;
  sendMessage: (content: string, source?: 'voice' | 'text') => void;
  processVoiceInput: (transcript: string, confidence: number) => void;

  // Emotional Resonance
  updateEmotionalState: (state: EmotionalState) => void;
  updateCognitiveLoad: (load: number) => void;

  // Agent Routing
  routeToMsTravElle: (query: string) => void;
  routeToMissTriv: (query: string) => void;
  activateFallback: () => void;

  // Utility Functions
  clearError: () => void;
  toggleVoice: () => void;

  // Getters
  getSessionStability: () => number;
  getCurrentCognitiveLoad: () => number;
  getMessageHistory: () => ChAtMessage[];
}

// Create Context
const ChAtContext = createContext<ChAtContextType | undefined>(undefined);

// Provider Component
interface ChAtProviderProps {
  children: React.ReactNode;
  initialEmotionalState?: EmotionalState;
  enableVoice?: boolean;
  maxCognitiveLoad?: number;
}

export function ChAtProvider({
  children,
  initialEmotionalState,
  enableVoice = true,
  maxCognitiveLoad = 0.8,
}: ChAtProviderProps) {
  const [state, dispatch] = useReducer(chAtReducer, {
    ...initialState,
    emotionalState: initialEmotionalState || initialState.emotionalState,
    voiceEnabled: enableVoice,
  });

  // Hooks Integration

  // We only use the bits that actually exist on useVoiceProcessing:
  // { isVoiceActive, startVoiceSession, completeVoiceSession, cancelVoiceSession, isProcessing, ... }
  const {
    isVoiceActive,
    startVoiceSession,
    completeVoiceSession,
    cancelVoiceSession,
    isProcessing: voiceIsProcessing,
  } = useVoiceProcessing();

  const { currentResonance } = useEmotionalResonance();

  // Relaxed typing for memory hook to avoid fighting its internal MemoryData constraint
  const { storeMemory } = useSessionMemory<any>('ch@-session', null as any);
  const sessionRef = useRef<string | null>(null);

  // Session Management
  const startSession = useCallback(
    (emotionalContext?: EmotionalState) => {
      const sessionId = uuidv4();
      const context = emotionalContext || state.emotionalState;

      dispatch({
        type: 'SESSION_START',
        payload: {
          sessionId,
          emotionalContext: context,
        },
      });

      sessionRef.current = sessionId;

      // Log session start for emotional tracking
      dispatch({
        type: 'ADD_MESSAGE',
        payload: {
          id: uuidv4(),
          content: 'Session started with Ch@. How can I assist with your travel plans today?',
          role: 'system',
          timestamp: Date.now(),
          emotionalTone: 'calm',
          cognitiveLoad: 0.1,
          metadata: {
            processingTime: 0,
            confidence: 1,
          },
        },
      });
    },
    [state.emotionalState]
  );

  const endSession = useCallback(() => {
    if (state.currentSession) {
      storeMemory(state.currentSession as any);
    }
    dispatch({ type: 'SESSION_END' });
    sessionRef.current = null;
  }, [state.currentSession, storeMemory]);

  const updateSession = useCallback((updates: Partial<ChAtSession>) => {
    dispatch({ type: 'SESSION_UPDATE', payload: updates });
  }, []);

  // Voice Interface
  const startListening = useCallback(async () => {
    if (!state.voiceEnabled || state.isProcessing) return;

    try {
      await startVoiceSession();
      dispatch({ type: 'SET_LISTENING', payload: true });
      dispatch({ type: 'SET_ERROR', payload: null });
    } catch (error) {
      dispatch({
        type: 'SET_ERROR',
        payload:
          'Voice recognition failed to start. Please check your microphone permissions.',
      });
    }
  }, [state.voiceEnabled, state.isProcessing, startVoiceSession]);

  const stopListening = useCallback(() => {
    // Treat stop as cancelling/finishing the current voice session
    cancelVoiceSession();
    completeVoiceSession();
    dispatch({ type: 'SET_LISTENING', payload: false });
  }, [cancelVoiceSession, completeVoiceSession]);

  const sendMessage = useCallback(
    (content: string, source: 'voice' | 'text' = 'text') => {
      if (!state.currentSession || !content.trim()) return;

      // Add user message
      const userMessage: ChAtMessage = {
        id: uuidv4(),
        content: content.trim(),
        role: 'user',
        timestamp: Date.now(),
        source,
        metadata: {
          processingTime: 0,
          confidence: source === 'voice' ? 0.9 : 1,
        },
      };

      dispatch({ type: 'ADD_MESSAGE', payload: userMessage });
      dispatch({ type: 'SET_PROCESSING', payload: true });

      // Calculate cognitive load impact
      const wordCount = content.split(/\s+/).length;
      const loadIncrease = Math.min(wordCount * 0.02, 0.3);
      const newLoad = Math.min(state.cognitiveLoad + loadIncrease, maxCognitiveLoad);

      dispatch({ type: 'SET_COGNITIVE_LOAD', payload: newLoad });

      // Simulate processing delay based on cognitive load
      const processingTime = 800 + newLoad * 1200;

      setTimeout(() => {
        // Generate response based on content and emotional state
        const response = generateChAtResponse(content, state.emotionalState, newLoad);

        const assistantMessage: ChAtMessage = {
          id: uuidv4(),
          content: response.content,
          role: 'assistant',
          timestamp: Date.now(),
          emotionalTone: response.tone,
          cognitiveLoad: response.cognitiveLoad,
          source: 'system',
          metadata: {
            processingTime,
            confidence: response.confidence,
            fallbackUsed: response.fallbackUsed,
            agentRoute: response.agentRoute,
          },
        };

        dispatch({ type: 'ADD_MESSAGE', payload: assistantMessage });
        dispatch({ type: 'SET_PROCESSING', payload: false });

        // Update cognitive load with response impact
        const responseLoad = Math.max(newLoad - 0.1, 0.1);
        dispatch({ type: 'SET_COGNITIVE_LOAD', payload: responseLoad });

        // Speak response if voice is enabled and message came from voice
        if (state.voiceEnabled && source === 'voice') {
          dispatch({ type: 'SET_SPEAKING', payload: true });
          // In real implementation, this would use TTS
          setTimeout(() => {
            dispatch({ type: 'SET_SPEAKING', payload: false });
          }, response.content.length * 60); // Estimate speaking time
        }
      }, processingTime);
    },
    [state.currentSession, state.emotionalState, state.cognitiveLoad, state.voiceEnabled, maxCognitiveLoad]
  );

  const processVoiceInput = useCallback(
    (transcript: string, confidence: number) => {
      dispatch({ type: 'SET_TRANSCRIPT', payload: transcript });

      if (confidence > 0.7) {
        sendMessage(transcript, 'voice');
      } else {
        dispatch({
          type: 'SET_ERROR',
          payload: "I didn't quite catch that. Could you please repeat?",
        });
      }
    },
    [sendMessage]
  );

  // Emotional Resonance
  const updateEmotionalState = useCallback((newState: EmotionalState) => {
    dispatch({ type: 'SET_EMOTIONAL_STATE', payload: newState });
  }, []);

  const updateCognitiveLoad = useCallback(
    (load: number) => {
      dispatch({ type: 'SET_COGNITIVE_LOAD', payload: Math.min(load, maxCognitiveLoad) });
    },
    [maxCognitiveLoad]
  );

  // Agent Routing
  const routeToMsTravElle = useCallback(
    (query: string) => {
      dispatch({
        type: 'ADD_MESSAGE',
        payload: {
          id: uuidv4(),
          content: `Routing to Ms Trav-Elle for journey planning: "${query}"`,
          role: 'agent',
          timestamp: Date.now(),
          metadata: {
            agentRoute: 'ms-trav-elle',
          },
        },
      });

      updateSession({ activeRoute: 'ms-trav-elle' });
    },
    [updateSession]
  );

  const routeToMissTriv = useCallback(
    (query: string) => {
      dispatch({
        type: 'ADD_MESSAGE',
        payload: {
          id: uuidv4(),
          content: `Routing to Miss Triv for factual information: "${query}"`,
          role: 'agent',
          timestamp: Date.now(),
          metadata: {
            agentRoute: 'miss-triv',
            fallbackUsed: true,
          },
        },
      });

      updateSession({ activeRoute: 'miss-triv' });
      dispatch({ type: 'ACTIVATE_FALLBACK' });
    },
    [updateSession]
  );

  const activateFallback = useCallback(() => {
    dispatch({ type: 'ACTIVATE_FALLBACK' });
  }, []);

  // Utility Functions
  const clearError = useCallback(() => {
    dispatch({ type: 'SET_ERROR', payload: null });
  }, []);

  const toggleVoice = useCallback(() => {
    dispatch({ type: 'SET_VOICE_ENABLED', payload: !state.voiceEnabled });
  }, [state.voiceEnabled]);

  // Getters
  const getSessionStability = useCallback(() => {
    return state.sessionStability;
  }, [state.sessionStability]);

  const getCurrentCognitiveLoad = useCallback(() => {
    return state.cognitiveLoad;
  }, [state.cognitiveLoad]);

  const getMessageHistory = useCallback(() => {
    return state.currentSession?.messageHistory || [];
  }, [state.currentSession]);

  // Effects

  // Sync voice state from voice processing hook into our reducer
  useEffect(() => {
    // "Listening" ~= voice session active and not currently processing result
    dispatch({
      type: 'SET_LISTENING',
      payload: Boolean(isVoiceActive && !voiceIsProcessing),
    });
  }, [isVoiceActive, voiceIsProcessing]);

  // Update resonance vector when emotional resonance changes
  useEffect(() => {
    if (currentResonance) {
      dispatch({ type: 'UPDATE_RESONANCE', payload: currentResonance });
    }
  }, [currentResonance]);

  // Auto-start session if not already started
  useEffect(() => {
    if (!state.currentSession && enableVoice) {
      startSession();
    }
  }, [state.currentSession, enableVoice, startSession]);

  // Monitor cognitive load and adjust behavior
  useEffect(() => {
    if (state.cognitiveLoad > maxCognitiveLoad * 0.8) {
      dispatch({
        type: 'ADD_MESSAGE',
        payload: {
          id: uuidv4(),
          content:
            'I notice this might be getting complex. Would you like me to simplify or take a break?',
          role: 'system',
          timestamp: Date.now(),
          emotionalTone: 'calm',
          cognitiveLoad: 0.1,
        },
      });
    }
  }, [state.cognitiveLoad, maxCognitiveLoad]);

  // Context Value
  const contextValue: ChAtContextType = {
    state,
    startSession,
    endSession,
    updateSession,
    startListening,
    stopListening,
    sendMessage,
    processVoiceInput,
    updateEmotionalState,
    updateCognitiveLoad,
    routeToMsTravElle,
    routeToMissTriv,
    activateFallback,
    clearError,
    toggleVoice,
    getSessionStability,
    getCurrentCognitiveLoad,
    getMessageHistory,
  };

  return <ChAtContext.Provider value={contextValue}>{children}</ChAtContext.Provider>;
}

// Hook for using Ch@ Context
export function useChAt(): ChAtContextType {
  const context = useContext(ChAtContext);
  if (context === undefined) {
    throw new Error('useChAt must be used within a ChAtProvider');
  }
  return context;
}

// Response Generation Helper (Mock implementation - would connect to DeepSeek LLM in production)
function generateChAtResponse(
  input: string,
  emotionalState: EmotionalState,
  cognitiveLoad: number
): {
  content: string;
  tone: string;
  cognitiveLoad: number;
  confidence: number;
  fallbackUsed: boolean;
  agentRoute?: string;
} {
  const calmness = emotionalState.dimensions.calmness;
  const anxiety = emotionalState.dimensions.anxiety;

  // Simple response logic - in production this would call DeepSeek LLM
  if (input.toLowerCase().includes('travel') || input.toLowerCase().includes('trip')) {
    return {
      content:
        'I can help with travel planning. Let me connect you with Ms Trav-Elle who specializes in creating beautiful journey experiences.',
      tone: calmness > 0.7 ? 'calm' : anxiety > 0.6 ? 'reassuring' : 'helpful',
      cognitiveLoad: Math.max(cognitiveLoad - 0.1, 0.1),
      confidence: 0.9,
      fallbackUsed: false,
      agentRoute: 'ms-trav-elle',
    };
  }

  if (input.toLowerCase().includes('help') || input.toLowerCase().includes('what can you do')) {
    return {
      content:
        "I'm Ch@, your voice companion. I can help with travel planning, answer questions, or connect you with specialists like Ms Trav-Elle for journeys or Miss Triv for facts. How can I assist you?",
      tone: 'helpful',
      cognitiveLoad: 0.2,
      confidence: 0.95,
      fallbackUsed: false,
    };
  }

  // Default response
  return {
    content:
      "I understand. I'm here to help make your travel experience smooth and enjoyable. Could you tell me more about what you're looking for?",
    tone: calmness > 0.7 ? 'calm' : 'neutral',
    cognitiveLoad: 0.3,
    confidence: 0.8,
    fallbackUsed: false,
  };
}

export default function AutoStubComponent() {
  return null;
}
