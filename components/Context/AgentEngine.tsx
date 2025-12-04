// components/Context/AgentEngine.tsx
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
  useSoulprintContinuity 
} from '@/hooks';
import { 
  EmotionalResonanceContext, 
  CognitiveLoadContext, 
  SessionContext,
  VoiceContext
} from '@/context';

// ---------------------------------------------
// Local soulprint marker (replaces @/lib/soulprint SOULPRINT_SAFE)
// ---------------------------------------------
const SOULPRINT_SAFE = 'pantheon:agent-engine:soulprint-safe';

// ---------------------------------------------
// Local agent types (replaces @/types/agent usage)
// ---------------------------------------------
export type AgentName =
  | 'ChAt'
  | 'MsTravElle'
  | 'Oracle'
  | 'Troll'
  | 'Carter'
  | 'CartElle'
  | 'MissTriv'
  | 'CaptainFailSafe'
  | 'DogsBod-i';

export type AgentStatus =
  | 'idle'
  | 'active'
  | 'error'
  | 'fallback'
  | 'monitoring'
  | 'standby'
  | 'throttled';

export interface AgentRequest {
  input: string;
  context?: Record<string, unknown>;
  isVoice?: boolean;
  resonanceBoost?: boolean;
  [key: string]: unknown;
}

export interface AgentResponse {
  id: string;
  agent: AgentName;
  output: string;
  meta?: Record<string, unknown>;
}

export interface AgentState {
  status: AgentStatus;
  lastActive?: number;
  lastRequest?: AgentRequest;
  lastResponse?: AgentResponse;
  lastError?: string;
  darkMode?: boolean;
  resonance?: number;
  matrixActive?: boolean;
  lastScan?: number;
  lastLocation?: string | null;
  emotionMap?: Record<string, number>;
  fallbackUsed?: string | AgentName;
  fallbackInitiated?: number;
  [key: string]: unknown;
}

export interface SoulprintTracePoint {
  timestamp: number;
  resonance: number;
  agent: AgentName;
}

export interface SoulprintStableState {
  agents: Record<AgentName, AgentState>;
  timestamp: number;
}

export interface SoulprintState {
  continuityId: string;
  emotionalTrace: SoulprintTracePoint[];
  cognitivePatterns: Array<unknown>;
  lastStableState: SoulprintStableState | null;
  [key: string]: unknown;
}

export interface AgentFallback {
  type: 'MissTriv' | 'CaptainFailSafe';
  reason?: string;
  targetAgent?: AgentName;
}

// ---------------------------------------------
// Local helpers (replaces @/lib/agentEngine helpers)
// ---------------------------------------------

const cognitiveThrottle = async (cognitiveLoad: number): Promise<void> => {
  const delay = Math.min(500, Math.max(50, Math.round(cognitiveLoad * 3)));
  if (delay <= 0) return;
  await new Promise(resolve => setTimeout(resolve, delay));
};

const resonanceLock = (_resonanceLevel: number): boolean => {
  // Hook for introducing stability / gating if needed
  return true;
};

const applyEmotionalTone = (
  request: AgentRequest,
  emotionalState: unknown
): AgentRequest => {
  const tone =
    typeof emotionalState === 'string'
      ? emotionalState
      : request.context?.emotionalState;

  return {
    ...request,
    context: {
      ...request.context,
      emotionalState: emotionalState,
      tone
    }
  };
};

const routeToLLM = async (
  agent: AgentName,
  request: AgentRequest,
  meta: {
    resonance: boolean;
    emotionalState: unknown;
    cognitiveLoad: number;
    soulprintId: string;
  }
): Promise<AgentResponse> => {
  const res = await fetch('/api/agent/route', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      agent,
      request,
      meta
    })
  });

  if (!res.ok) {
    throw new Error(`LLM route failed for agent ${agent}`);
  }

  const data = (await res.json()) as Partial<AgentResponse> & {
    output?: string;
  };

  if (!data.output) {
    throw new Error('Invalid LLM response payload');
  }

  return {
    id: data.id ?? `resp-${Date.now()}`,
    agent,
    output: data.output,
    meta: data.meta ?? {}
  };
};

const handleAgentFailure = async (
  agent: AgentName,
  error: unknown,
  context: {
    resonanceLevel: number;
    cognitiveLoad: number;
    soulprint: SoulprintState;
  }
): Promise<AgentResponse> => {
  const err =
    error instanceof Error
      ? error
      : new Error(typeof error === 'string' ? error : 'Unknown agent error');

  console.error('Agent failure', {
    agent,
    error: err.message,
    stack: err.stack,
    context
  });

  return {
    id: `fallback-${Date.now()}`,
    agent,
    output:
      'A fallback safety response has been triggered due to an internal error.',
    meta: {
      error: err.message,
      cognitiveLoad: context.cognitiveLoad,
      resonanceLevel: context.resonanceLevel,
      continuityId: context.soulprint.continuityId
    }
  };
};

// ---------------------------------------------
// Context shape
// ---------------------------------------------

interface AgentEngineContextType {
  agentState: Record<AgentName, AgentState>;
  requestAgent: (agent: AgentName, request: AgentRequest) => Promise<AgentResponse>;
  activateDarkMode: (agent: 'MsTravElle') => Promise<AgentResponse>;
  triggerFallback: (fallback: AgentFallback) => Promise<AgentResponse>;
  getAgentStatus: (agent: AgentName) => AgentStatus;
  soulprint: SoulprintState;
}

const AgentEngineContext = createContext<AgentEngineContextType | null>(null);

interface AgentEngineProviderProps {
  children: ReactNode;
  initialSoulprint?: Partial<SoulprintState>;
}

export const AgentEngineProvider: React.FC<AgentEngineProviderProps> = ({
  children,
  initialSoulprint = {}
}) => {
  // Context hooks – note: these are hook-like exports from @/context, not React.Context
  const { user } = SessionContext();
  const { resonanceLevel, emotionalState } = EmotionalResonanceContext();
  const { cognitiveLoad } = CognitiveLoadContext();
  const { isVoiceActive } = VoiceContext();

  // Custom hooks
  const { updateResonance } = useEmotionalResonance();
  const { reduceCognitiveLoad } = useCognitiveLoad();
  const { saveSessionMemory, getSessionMemory } = useSessionMemory();
  const { ensureContinuity } = useSoulprintContinuity();

  // Agent state management
  const [agentState, setAgentState] = useState<Record<AgentName, AgentState>>({
    ChAt: { status: 'idle', lastActive: 0 },
    MsTravElle: { status: 'idle', darkMode: false, resonance: 0 },
    Oracle: { status: 'active', matrixActive: false },
    Troll: { status: 'monitoring', lastScan: 0 },
    Carter: { status: 'idle', lastLocation: null },
    CartElle: { status: 'idle', emotionMap: {} },
    MissTriv: { status: 'standby' },
    CaptainFailSafe: { status: 'standby' },
    'DogsBod-i': { status: 'idle', lastActive: 0 }
  });

  // Soulprint state
  const [soulprint, setSoulprint] = useState<SoulprintState>({
    continuityId: user?.id ? `usr-${user.id}` : `anon-${Date.now()}`,
    emotionalTrace: [],
    cognitivePatterns: [],
    lastStableState: null,
    ...initialSoulprint
  });

  // Agent queue with cognitive prioritization
  const agentQueue = useRef<
    {
      agent: AgentName;
      request: AgentRequest;
      resolve: (value: AgentResponse) => void;
      reject: (reason?: unknown) => void;
    }[]
  >([]);
  const isProcessing = useRef(false);

  // Save soulprint state to session
  useEffect(() => {
    saveSessionMemory('soulprintState', soulprint);
  }, [soulprint, saveSessionMemory]);

  // Initialize from session
  useEffect(() => {
    const savedSoulprint = getSessionMemory('soulprintState');
    if (savedSoulprint) {
      setSoulprint((prev: SoulprintState) => ({ ...prev, ...savedSoulprint }));
    }

    const savedAgentState = getSessionMemory('agentState');
    if (savedAgentState) {
      setAgentState(savedAgentState as Record<AgentName, AgentState>);
    }
  }, [getSessionMemory]);

  // Process agent queue
  async function processQueue(): Promise<void> {
    if (isProcessing.current || agentQueue.current.length === 0) return;

    isProcessing.current = true;
    const nextItem = agentQueue.current.shift();

    if (!nextItem) {
      isProcessing.current = false;
      return;
    }

    const { agent, request, resolve } = nextItem;

    try {
      // Apply cognitive throttling based on current load
      await cognitiveThrottle(cognitiveLoad);

      // Apply resonance lock for emotional stability
      const resonanceLocked = resonanceLock(resonanceLevel);

      // Route to the appropriate LLM with emotional context
      const response = await routeToLLM(agent, request, {
        resonance: resonanceLocked,
        emotionalState,
        cognitiveLoad,
        soulprintId: soulprint.continuityId
      });

      // Update emotional trace
      setSoulprint((prev: SoulprintState) => ({
        ...prev,
        emotionalTrace: [
          ...prev.emotionalTrace.slice(-9),
          { timestamp: Date.now(), resonance: resonanceLevel, agent }
        ]
      }));

      // Update agent state
      setAgentState((prev: Record<AgentName, AgentState>) => ({
        ...prev,
        [agent]: {
          ...prev[agent],
          status: 'idle',
          lastResponse: response,
          lastActive: Date.now()
        }
      }));

      resolve(response);
    } catch (error) {
      const fallbackResponse = await handleAgentFailure(agent, error, {
        resonanceLevel,
        cognitiveLoad,
        soulprint
      });

      setAgentState((prev: Record<AgentName, AgentState>) => {
        const lastError =
          error instanceof Error
            ? error.message
            : typeof error === 'string'
            ? error
            : 'Unknown error';
        return {
          ...prev,
          [agent]: {
            ...prev[agent],
            status: 'fallback',
            lastError,
            fallbackUsed: fallbackResponse.agent
          }
        };
      });

      resolve(fallbackResponse);
    } finally {
      isProcessing.current = false;
      // Kick the next item if any
      if (agentQueue.current.length > 0) {
        void processQueue();
      }
    }
  }

  // Request agent service
  const requestAgent = useCallback(
    async (agent: AgentName, request: AgentRequest): Promise<AgentResponse> => {
      // Block during high cognitive load
      if (cognitiveLoad > 90) {
        throw new Error('Cognitive load too high for agent operations');
      }

      // Update agent state to active
      setAgentState((prev: Record<AgentName, AgentState>) => ({
        ...prev,
        [agent]: {
          ...prev[agent],
          status: 'active',
          lastRequest: request
        }
      }));

      // Apply emotional tone to request
      const tonedRequest = applyEmotionalTone(request, emotionalState);

      return new Promise<AgentResponse>((resolve, reject) => {
        // Add to queue with cognitive load priority sorting
        agentQueue.current.push({ agent, request: tonedRequest, resolve, reject });
        agentQueue.current.sort((a, b) => {
          // Prioritize voice requests and high resonance needs
          const aPriority =
            (a.request.isVoice ? 1 : 0) + (a.request.resonanceBoost ? 1 : 0);
          const bPriority =
            (b.request.isVoice ? 1 : 0) + (b.request.resonanceBoost ? 1 : 0);
          return bPriority - aPriority;
        });

        if (!isProcessing.current) {
          void processQueue();
        }
      });
    },
    [emotionalState, cognitiveLoad]
  );

  // Activate dark mode for MsTravElle
  const activateDarkMode = useCallback(
    async (agent: 'MsTravElle'): Promise<AgentResponse> => {
      if (cognitiveLoad > 85) {
        throw new Error('Cognitive load too high for dark mode activation');
      }

      setAgentState((prev: Record<AgentName, AgentState>) => ({
        ...prev,
        MsTravElle: {
          ...prev.MsTravElle,
          darkMode: true,
          status: 'active'
        }
      }));

      // This is a real async branch; in a full build this would call an API or engine.
      return new Promise<AgentResponse>((resolve) => {
        setTimeout(() => {
          resolve({
            id: `dark-${Date.now()}`,
            agent,
            output: 'DarkStream Relay activated',
            meta: { mode: 'dark', success: true }
          });
        }, 1000);
      });
    },
    [cognitiveLoad]
  );

  // Trigger fallback agents
  const triggerFallback = useCallback(
    async (fallback: AgentFallback): Promise<AgentResponse> => {
      reduceCognitiveLoad(15); // Reduce load when fallbacks activate

      setAgentState((prev: Record<AgentName, AgentState>) => {
        const newState: Record<AgentName, AgentState> = { ...prev };

        // Activate fallback agent
        if (fallback.type === 'MissTriv') {
          newState.MissTriv = { ...prev.MissTriv, status: 'active' };
        } else {
          newState.CaptainFailSafe = { ...prev.CaptainFailSafe, status: 'active' };
        }

        // Deactivate problematic agents
        if (fallback.targetAgent && newState[fallback.targetAgent]) {
          newState[fallback.targetAgent] = {
            ...prev[fallback.targetAgent],
            status: 'fallback',
            fallbackInitiated: Date.now()
          };
        }

        return newState;
      });

      // Save recovery state to soulprint
      setSoulprint((prev: SoulprintState) => ({
        ...prev,
        lastStableState: {
          agents: agentState,
          timestamp: Date.now()
        }
      }));

      return {
        id: `fallback-${Date.now()}`,
        agent: fallback.targetAgent ?? 'CaptainFailSafe',
        output: `${fallback.type} activated`,
        meta: {
          reason: fallback.reason,
          targetAgent: fallback.targetAgent,
          success: true
        }
      };
    },
    [agentState, reduceCognitiveLoad]
  );

  // Get agent status
  const getAgentStatus = useCallback(
    (agent: AgentName): AgentStatus => {
      return agentState[agent]?.status || 'idle';
    },
    [agentState]
  );

  // Handle soulprint continuity
  useEffect(() => {
    const continuity = ensureContinuity(soulprint);
    if (continuity) {
      setSoulprint((prev: SoulprintState) => ({ ...prev, ...continuity }));
    }
  }, [soulprint, ensureContinuity]);

  // Emotional resonance effect on agents
  useEffect(() => {
    if (resonanceLevel > 75) {
      // Boost MsTravElle when resonance is high
      setAgentState((prev: Record<AgentName, AgentState>) => ({
        ...prev,
        MsTravElle: {
          ...prev.MsTravElle,
          resonance: resonanceLevel
        }
      }));

      // Activate Oracle matrix during peak resonance
      if (resonanceLevel > 85) {
        setAgentState((prev: Record<AgentName, AgentState>) => ({
          ...prev,
          Oracle: {
            ...prev.Oracle,
            matrixActive: true
          }
        }));
      }
    }

    // Update resonance in soulprint
    updateResonance(resonanceLevel);
  }, [resonanceLevel, updateResonance]);

  // Cognitive load effect on agents
  useEffect(() => {
    if (cognitiveLoad > 80) {
      // Throttle non-essential agents
      setAgentState((prev: Record<AgentName, AgentState>) => ({
        ...prev,
        Troll: { ...prev.Troll, status: 'throttled' },
        CartElle: { ...prev.CartElle, status: 'throttled' }
      }));
    }

    // Activate Captain Fail-Safe at critical load
    if (cognitiveLoad > 95) {
      void triggerFallback({
        type: 'CaptainFailSafe',
        reason: 'critical cognitive load'
      });
    }
  }, [cognitiveLoad, triggerFallback]);

  // Context value
  const contextValue: AgentEngineContextType = {
    agentState,
    requestAgent,
    activateDarkMode,
    triggerFallback,
    getAgentStatus,
    soulprint
  };

  return (
    <AgentEngineContext.Provider value={contextValue}>
      <div data-soulprint={SOULPRINT_SAFE}>
        {children}
      </div>
    </AgentEngineContext.Provider>
  );
};

export const useAgentEngine = () => {
  const context = useContext(AgentEngineContext);
  if (!context) {
    throw new Error('useAgentEngine must be used within an AgentEngineProvider');
  }
  return context;
};

export default AgentEngineProvider;
