// components/Context/ChAtContext.tsx
import React, { 
  createContext, 
  useContext, 
  useState, 
  useEffect, 
  useCallback, 
  useRef,
  ReactNode
} from 'react';
import { 
  useEmotionalResonance, 
  useCognitiveLoad, 
  useSessionMemory, 
  useSoulprintContinuity,
  useSpeechInput
} from '@/hooks';
import { 
  EmotionalResonanceContext, 
  CognitiveLoadContext, 
  SessionContext,
  VoiceContext,
  AgentEngineContext
} from '@/context';

// Local soulprint marker for Ch@
const SOULPRINT_SAFE = 'pantheon:ch@:soulprint-safe';

interface ChAtState {
  status: 'idle' | 'listening' | 'processing' | 'fallback' | 'error';
  conversation: Array<{
    id: string;
    text: string;
    sender: 'user' | 'Ch@' | 'fallback';
    timestamp: number;
    emotionalTone?: string;
    cognitiveLoadAtReceive?: number;
  }>;
  lastResponse?: string;
  lastError?: string;
  fallbackUsed?: boolean;
  voiceActive: boolean;
}

interface ChAtContextType {
  state: ChAtState;
  sendMessage: (text: string, isVoice?: boolean) => Promise<string>;
  startListening: () => void;
  stopListening: () => void;
  clearConversation: () => void;
  activateFallback: () => void;
  currentTone: string;
}

const ChAtContext = createContext<ChAtContextType | null>(null);

interface ChAtProviderProps {
  children: ReactNode;
  initialSessionId?: string;
}

type ConversationEntry = ChAtState['conversation'][number];

interface DeepSeekMeta {
  resonance: boolean;
  emotionalState: string | undefined;
  cognitiveLoad: number;
  sessionId: string;
}

interface FallbackMeta {
  sessionId: string;
  cognitiveLoad: number;
}

const generateSessionId = (): string => {
  return `sess-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
};

const emotionalTruncate = (
  text: string,
  cognitiveLoad: number,
  maxLength: number
): string => {
  if (text.length <= maxLength) return text;
  const loadFactor = Math.min(1, Math.max(0.3, 1 - cognitiveLoad / 150));
  const targetLength = Math.max(40, Math.floor(maxLength * loadFactor));
  return text.slice(0, targetLength).trimEnd() + '…';
};

const applyEmotionalTone = (text: string, tone: string): string => {
  switch (tone) {
    case 'supportive':
    case 'reassuring':
      return `${text}\n\n(Respond with extra patience and reassurance.)`;
    case 'enthusiastic':
    case 'playful':
      return `${text}\n\n(Respond with upbeat, playful energy.)`;
    default:
      return text;
  }
};

const cognitiveThrottle = async (cognitiveLoad: number): Promise<void> => {
  const delay = Math.min(500, Math.max(50, Math.round(cognitiveLoad * 3)));
  if (delay <= 0) return;
  await new Promise(resolve => setTimeout(resolve, delay));
};

const resonanceLock = (_resonanceLevel: number): boolean => {
  // Hook for stability; currently always true
  return true;
};

const routeToDeepSeek = async (
  message: string,
  conversation: ConversationEntry[],
  meta: DeepSeekMeta
): Promise<{ response: string }> => {
  const res = await fetch('/api/chat/deepseek', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      message,
      conversation,
      meta
    })
  });

  if (!res.ok) {
    throw new Error('Failed to reach DeepSeek route');
  }

  return res.json();
};

const fallbackToScribeNet = async (
  message: string,
  conversation: ConversationEntry[],
  meta: FallbackMeta
): Promise<{ response: string }> => {
  const res = await fetch('/api/chat/scribenet-fallback', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      message,
      conversation,
      meta
    })
  });

  if (!res.ok) {
    throw new Error('Failed to reach ScribeNet fallback');
  }

  return res.json();
};

export const ChAtProvider: React.FC<ChAtProviderProps> = ({ 
  children, 
  initialSessionId 
}) => {
  // Context hooks (from '@/context' – exported as hook-like accessors)
  const { user } = SessionContext();
  const { resonanceLevel, emotionalState } = EmotionalResonanceContext();
  const { cognitiveLoad } = CognitiveLoadContext();
  const { isVoiceActive, registerVoiceCommands } = VoiceContext();
  const { requestAgent } = AgentEngineContext();
  
  // Custom hooks
  const { updateResonance } = useEmotionalResonance();
  const { reduceCognitiveLoad } = useCognitiveLoad();
  const { saveSessionMemory, getSessionMemory } = useSessionMemory();
  const { ensureContinuity } = useSoulprintContinuity();
  const { startListening: startSpeechInput, stopListening: stopSpeechInput, transcript } = useSpeechInput();
  
  // State management
  const [state, setState] = useState<ChAtState>({
    status: 'idle',
    conversation: [],
    voiceActive: false
  });
  
  const [currentTone, setCurrentTone] = useState<string>('calm');
  const [sessionId, setSessionId] = useState<string>(initialSessionId || generateSessionId());
  
  // Refs
  const processingTimeout = useRef<NodeJS.Timeout | null>(null);
  const conversationRef = useRef(state.conversation);
  conversationRef.current = state.conversation;
  
  // Save conversation to session memory
  useEffect(() => {
    saveSessionMemory(`ch@_conversation_${sessionId}`, state.conversation);
  }, [state.conversation, sessionId, saveSessionMemory]);
  
  // Initialize from session
  useEffect(() => {
    const savedConversation = getSessionMemory(`ch@_conversation_${sessionId}`);
    if (savedConversation) {
      setState(prev => ({
        ...prev,
        conversation: savedConversation
      }));
    }
    
    const savedState = getSessionMemory(`ch@_state_${sessionId}`);
    if (savedState) {
      setState(prev => ({ ...prev, ...savedState }));
    }
  }, [sessionId, getSessionMemory]);
  
  // Handle voice transcript
  useEffect(() => {
    if (transcript && state.status === 'listening') {
      setState(prev => ({
        ...prev,
        conversation: [
          ...prev.conversation,
          {
            id: `msg-${Date.now()}`,
            text: transcript,
            sender: 'user',
            timestamp: Date.now(),
            emotionalTone: typeof emotionalState === 'string' ? emotionalState : undefined,
            cognitiveLoadAtReceive: cognitiveLoad
          }
        ]
      }));
    }
  }, [transcript, state.status, emotionalState, cognitiveLoad]);
  
  // Register voice commands
  useEffect(() => {
    if (!isVoiceActive) return;
    
    const commands = {
      'send message': () => {
        if (state.status === 'listening' && transcript) {
          stopListening();
          sendMessage(transcript, true);
        }
      },
      'clear conversation': clearConversation,
      'start listening': startListening,
      'stop listening': stopListening,
      'activate fallback': activateFallback
    };
    
    registerVoiceCommands(commands);
    
    return () => {
      if (processingTimeout.current) clearTimeout(processingTimeout.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isVoiceActive, registerVoiceCommands, state.status, transcript]);
  
  // Emotional tone adjustment
  useEffect(() => {
    let newTone = 'calm';
    if (resonanceLevel < 40) newTone = 'supportive';
    if (resonanceLevel > 70) newTone = 'playful';
    if (emotionalState === 'anxious') newTone = 'reassuring';
    if (emotionalState === 'excited') newTone = 'enthusiastic';
    
    setCurrentTone(newTone);
  }, [resonanceLevel, emotionalState]);
  
  // Send message to Ch@ agent
  const sendMessage = useCallback(async (text: string, isVoice = false): Promise<string> => {
    if (cognitiveLoad > 90) {
      throw new Error('Cognitive load too high for conversation');
    }
    
    // Add user message to conversation
    const userMessage = {
      id: `msg-${Date.now()}`,
      text: emotionalTruncate(text, cognitiveLoad, 150),
      sender: 'user' as const,
      timestamp: Date.now(),
      emotionalTone: typeof emotionalState === 'string' ? emotionalState : undefined,
      cognitiveLoadAtReceive: cognitiveLoad
    };
    
    setState(prev => ({
      ...prev,
      status: 'processing',
      conversation: [...prev.conversation, userMessage]
    }));
    
    // Apply cognitive throttling based on current load
    await cognitiveThrottle(cognitiveLoad);
    
    // Apply emotional tone to message
    const tonedMessage = applyEmotionalTone(text, currentTone);
    
    try {
      // Apply resonance lock for emotional stability
      const resonanceLocked = resonanceLock(resonanceLevel);
      
      // Route to DeepSeek LLM
      const response = await routeToDeepSeek(
        tonedMessage, 
        conversationRef.current,
        {
          resonance: resonanceLocked,
          emotionalState: typeof emotionalState === 'string' ? emotionalState : undefined,
          cognitiveLoad,
          sessionId
        }
      );
      
      // Process response
      const responseText = response.response;
      
      // Update emotional trace
      updateResonance(resonanceLevel + 5); // Positive interaction boosts resonance
      
      // Add agent response to conversation
      const agentMessage = {
        id: `resp-${Date.now()}`,
        text: emotionalTruncate(responseText, cognitiveLoad, 200),
        sender: 'Ch@' as const,
        timestamp: Date.now(),
        emotionalTone: currentTone,
        cognitiveLoadAtReceive: cognitiveLoad
      };
      
      setState(prev => ({
        ...prev,
        status: 'idle',
        conversation: [...prev.conversation, agentMessage],
        lastResponse: responseText
      }));
      
      return responseText;
    } catch (error) {
      // Fallback to ScribeNet
      try {
        const fallbackResponse = await fallbackToScribeNet(
          tonedMessage,
          conversationRef.current,
          {
            sessionId,
            cognitiveLoad
          }
        );
        
        const agentMessage = {
          id: `fallback-${Date.now()}`,
          text: emotionalTruncate(fallbackResponse.response, cognitiveLoad, 200),
          sender: 'fallback' as const,
          timestamp: Date.now(),
          emotionalTone: 'neutral',
          cognitiveLoadAtReceive: cognitiveLoad
        };
        
        setState(prev => ({
          ...prev,
          status: 'fallback',
          conversation: [...prev.conversation, agentMessage],
          fallbackUsed: true
        }));
        
        return fallbackResponse.response;
      } catch (fallbackError) {
        const message =
          fallbackError instanceof Error ? fallbackError.message : 'Unknown error';
        setState(prev => ({
          ...prev,
          status: 'error',
          lastError: message
        }));
        
        reduceCognitiveLoad(10); // Reduce cognitive load on error
        
        return "I'm having trouble responding right now. Please try again later.";
      }
    }
  }, [
    cognitiveLoad, 
    emotionalState, 
    currentTone, 
    resonanceLevel, 
    sessionId, 
    updateResonance, 
    reduceCognitiveLoad
  ]);
  
  // Voice interaction handlers
  const startListening = useCallback(() => {
    if (cognitiveLoad > 85) return;
    
    startSpeechInput();
    setState(prev => ({
      ...prev,
      status: 'listening',
      voiceActive: true
    }));
  }, [startSpeechInput, cognitiveLoad]);
  
  const stopListening = useCallback(() => {
    stopSpeechInput();
    setState(prev => ({
      ...prev,
      status: prev.status === 'listening' ? 'idle' : prev.status,
      voiceActive: false
    }));
  }, [stopSpeechInput]);
  
  // Clear conversation
  const clearConversation = useCallback(() => {
    setState(prev => ({
      ...prev,
      conversation: []
    }));
    
    // Create new session for continuity
    setSessionId(generateSessionId());
  }, []);
  
  // Activate fallback manually
  const activateFallback = useCallback(() => {
    if (state.status !== 'fallback') {
      setState(prev => ({
        ...prev,
        status: 'fallback',
        fallbackUsed: true
      }));
      
      reduceCognitiveLoad(10);
    }
  }, [state.status, reduceCognitiveLoad]);
  
  // Handle soulprint continuity
  useEffect(() => {
    const continuity = ensureContinuity({
      sessionId,
      conversation: state.conversation,
      emotionalTone: currentTone
    });
    
    if (continuity) {
      setState(prev => ({
        ...prev,
        conversation: continuity.conversation || prev.conversation
      }));
      setSessionId(continuity.sessionId || sessionId);
    }
  }, [state.conversation, sessionId, currentTone, ensureContinuity]);
  
  // Context value
  const contextValue: ChAtContextType = {
    state,
    sendMessage,
    startListening,
    stopListening,
    clearConversation,
    activateFallback,
    currentTone
  };
  
  return (
    <ChAtContext.Provider value={contextValue}>
      <div data-soulprint={SOULPRINT_SAFE}>
        {children}
      </div>
    </ChAtContext.Provider>
  );
};

export const useChAt = () => {
  const context = useContext(ChAtContext);
  if (!context) {
    throw new Error('useChAt must be used within a ChAtProvider');
  }
  return context;
};

export default ChAtProvider;
