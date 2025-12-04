import React, {
  createContext,
  useContext,
  useReducer,
  useEffect,
  useCallback,
  useMemo,
  ReactNode,
} from 'react';
import { v4 as uuidv4 } from 'uuid';
import { useEmotionalResonanceContext } from '@/context/EmotionalResonanceContext';
import { useVoiceProcessing } from '@/hooks/voice/useVoiceProcessing';
import { ResonanceState } from '@/types/emotional.d';
import { useSessionMemory } from '@/hooks/useSessionMemory';

// ---- Local types (decoupled from soulprint.d / services) ----

interface EmotionalBaseline {
  valence: number;
  arousal: number;
  dominance: number;
}

interface MinimalSoulprintSnapshot {
  id: string;
  emotionalBaseline: EmotionalBaseline;
  interactionPatterns: any[];
  recoveryTokens: string[];
  continuityScore: number;
  lastDeviceProfile: any | null;
}

interface EmotionalTraceEntry {
  timestamp: number;
  valence: number;
  arousal: number;
  dominance?: number;
  emotionalLabels?: string[];
}

interface AgentPresence {
  chAt: boolean;
  msTravElle: boolean;
  oracle: boolean;
}

export interface SessionState {
  sessionId: string;
  soulprint: MinimalSoulprintSnapshot;
  isActive: boolean;
  lastActive: number;
  recoveryCount: number;
  offline: boolean;
  voiceEnabled: boolean;
  emotionalTrace: EmotionalTraceEntry[];
  sessionStart: number;
  agentPresence: AgentPresence;
}

// Context types
type SessionContextType = {
  state: SessionState;
  updateSoulprint: (partial: Partial<MinimalSoulprintSnapshot>) => void;
  resetSession: (hardReset?: boolean) => void;
  activateOfflineMode: () => void;
  recoverSession: (recoveryToken: string) => Promise<boolean>;
};

type SessionAction =
  | { type: 'INITIALIZE_SESSION'; payload: SessionState }
  | { type: 'UPDATE_SESSION'; payload: Partial<SessionState> }
  | { type: 'UPDATE_SOULPRINT'; payload: Partial<MinimalSoulprintSnapshot> }
  | { type: 'RESET_SESSION'; payload?: { hardReset: boolean } }
  | { type: 'ACTIVATE_OFFLINE_MODE' }
  | { type: 'CAPTAIN_FAILSAFE_INTERVENTION'; payload: Partial<SessionState> };

// Initial state
const initialState: SessionState = {
  sessionId: '',
  soulprint: {
    id: '',
    emotionalBaseline: { valence: 0, arousal: 0, dominance: 0 },
    interactionPatterns: [],
    recoveryTokens: [],
    continuityScore: 1,
    lastDeviceProfile: null,
  },
  isActive: true,
  lastActive: Date.now(),
  recoveryCount: 0,
  offline: false,
  voiceEnabled: false,
  emotionalTrace: [],
  sessionStart: Date.now(),
  agentPresence: {
    chAt: true,
    msTravElle: false,
    oracle: false,
  },
};

// Create context
const SessionContext = createContext<SessionContextType>({
  state: initialState,
  updateSoulprint: () => {},
  resetSession: () => {},
  activateOfflineMode: () => {},
  recoverSession: async () => false,
});

// Session reducer
function sessionReducer(state: SessionState, action: SessionAction): SessionState {
  switch (action.type) {
    case 'INITIALIZE_SESSION':
      return action.payload;

    case 'UPDATE_SESSION':
      return {
        ...state,
        ...action.payload,
        lastActive: Date.now(),
      };

    case 'UPDATE_SOULPRINT':
      return {
        ...state,
        soulprint: {
          ...state.soulprint,
          ...action.payload,
          continuityScore: Math.min(1, state.soulprint.continuityScore + 0.05),
        },
      };

    case 'RESET_SESSION':
      if (action.payload?.hardReset) {
        return {
          ...initialState,
          sessionId: uuidv4(),
          sessionStart: Date.now(),
        };
      }
      return {
        ...state,
        recoveryCount: state.recoveryCount + 1,
        emotionalTrace: [],
        lastActive: Date.now(),
      };

    case 'ACTIVATE_OFFLINE_MODE':
      return {
        ...state,
        offline: true,
        agentPresence: {
          ...state.agentPresence,
          msTravElle: true, // Enable offline itinerary designer
        },
      };

    case 'CAPTAIN_FAILSAFE_INTERVENTION':
      return {
        ...state,
        ...action.payload,
        recoveryCount: state.recoveryCount + 1,
        lastActive: Date.now(),
      };

    default:
      return state;
  }
}

// Provider component
export function SessionProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(sessionReducer, initialState);

  const emotionalCtx = useEmotionalResonanceContext() as any;
  const emotionalState = emotionalCtx?.state as ResonanceState | undefined;

  const voiceProcessing = useVoiceProcessing() as any;
  const voiceStatus: string | undefined =
    voiceProcessing?.voiceStatus ??
    voiceProcessing?.status ??
    voiceProcessing?.state;

  const {
    data: storedSession,
    storeMemory,
  } = useSessionMemory<SessionState>('session', initialState);

  // Initialize session
  useEffect(() => {
    const initializeSession = async () => {
      try {
        if (storedSession && storedSession.sessionId) {
          dispatch({
            type: 'INITIALIZE_SESSION',
            payload: storedSession,
          });
        } else {
          const newSessionId = uuidv4();
          const fresh: SessionState = {
            ...initialState,
            sessionId: newSessionId,
            sessionStart: Date.now(),
          };
          dispatch({
            type: 'INITIALIZE_SESSION',
            payload: fresh,
          });
        }
      } catch (error) {
        // Fallback initialization
        console.error('Session initialization failed:', error);
        dispatch({
          type: 'INITIALIZE_SESSION',
          payload: {
            ...initialState,
            sessionId: uuidv4(),
            sessionStart: Date.now(),
          },
        });
        AgentActions.triggerCaptainFailsafe('SESSION_INIT_FAILURE');
      }
    };

    initializeSession();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Auto-save session state
  useEffect(() => {
    if (!state.sessionId) return;

    const saveSession = () => {
      try {
        storeMemory(state);
      } catch (error) {
        console.warn('Session save failed:', error);
        AgentActions.triggerCaptainFailsafe('SESSION_SAVE_FAILURE');
      }
    };

    const interval = setInterval(saveSession, 30000);
    window.addEventListener('beforeunload', saveSession);

    return () => {
      clearInterval(interval);
      window.removeEventListener('beforeunload', saveSession);
      saveSession();
    };
  }, [state, storeMemory]);

  // Capture emotional state changes
  useEffect(() => {
    if (!emotionalState || !state.sessionId) return;

    const lastTrace = state.emotionalTrace[state.emotionalTrace.length - 1];

    const valence = emotionalState.valence;
    const arousal = emotionalState.arousal;
    const dominance: number =
      (emotionalState as any).dominance ?? lastTrace?.dominance ?? 0;

    const labels: string[] = Array.isArray((emotionalState as any).emotionalLabels)
      ? [...(emotionalState as any).emotionalLabels]
      : [];

    const significantChange =
      !lastTrace ||
      Math.abs(lastTrace.valence - valence) > 0.1 ||
      Math.abs(lastTrace.arousal - arousal) > 0.15;

    if (significantChange) {
      dispatch({
        type: 'UPDATE_SESSION',
        payload: {
          emotionalTrace: [
            ...state.emotionalTrace.slice(-49), // Keep last 50 entries
            {
              timestamp: Date.now(),
              valence,
              arousal,
              dominance,
              emotionalLabels: labels,
            },
          ],
        },
      });
    }
  }, [emotionalState, state.emotionalTrace, state.sessionId]);

  // Sync voice state
  useEffect(() => {
    if (voiceStatus === undefined) return;

    dispatch({
      type: 'UPDATE_SESSION',
      payload: { voiceEnabled: voiceStatus === 'active' },
    });
  }, [voiceStatus]);

  // Session timeout handler (15 minutes)
  useEffect(() => {
    if (!state.isActive) return;

    const checkActivity = () => {
      const inactiveTime = Date.now() - state.lastActive;
      if (inactiveTime > 900_000) {
        dispatch({ type: 'UPDATE_SESSION', payload: { isActive: false } });
        AgentActions.triggerCaptainFailsafe('SESSION_TIMEOUT');
      }
    };

    const interval = setInterval(checkActivity, 60_000);
    return () => clearInterval(interval);
  }, [state.isActive, state.lastActive]);

  // Public API
  const updateSoulprint = useCallback((partial: Partial<MinimalSoulprintSnapshot>) => {
    dispatch({ type: 'UPDATE_SOULPRINT', payload: partial });
  }, []);

  const resetSession = useCallback((hardReset: boolean = false) => {
    if (hardReset) {
      dispatch({ type: 'RESET_SESSION', payload: { hardReset: true } });
    } else {
      dispatch({ type: 'RESET_SESSION' });
    }
  }, []);

  const activateOfflineMode = useCallback(() => {
    dispatch({ type: 'ACTIVATE_OFFLINE_MODE' });
    DogsBod.activateOfflineSupport(state);
  }, [state]);

  // For now, recovery token is advisory: we just try to restore from storedSession
  const recoverSession = useCallback(
    async (_recoveryToken: string): Promise<boolean> => {
      try {
        if (storedSession && storedSession.sessionId) {
          dispatch({
            type: 'CAPTAIN_FAILSAFE_INTERVENTION',
            payload: storedSession,
          });
          return true;
        }
        console.warn('No stored session available for recovery');
        return false;
      } catch (error) {
        console.error('Session recovery failed:', error);
        AgentActions.triggerCaptainFailsafe('SESSION_RECOVERY_FAILURE');
        return false;
      }
    },
    [storedSession],
  );

  // Context value
  const value = useMemo(
    () => ({
      state,
      updateSoulprint,
      resetSession,
      activateOfflineMode,
      recoverSession,
    }),
    [state, updateSoulprint, resetSession, activateOfflineMode, recoverSession],
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

// Custom hook
export function useSession() {
  const context = useContext(SessionContext);
  if (!context) {
    throw new Error('useSession must be used within a SessionProvider');
  }
  return context;
}

// Captain F@il-Safe integration
export namespace AgentActions {
  export const triggerCaptainFailsafe = (errorCode: string) => {
    console.warn(`[Captain F@il-Safe] Intervention triggered: ${errorCode}`);
  };
}

// DogsBod-i integration
export namespace DogsBod {
  export const activateOfflineSupport = (state: SessionState) => {
    console.log('[DogsBod-i] Offline support activated for session:', state.sessionId);
    // Hook service workers / background sync here in real implementation
  };

  export const backupSessionState = (state: SessionState) => {
    console.log('[DogsBod-i] Session state backed up for session:', state.sessionId);
    // Background syncing implementation would go here
  };
}

export default function AutoStubComponent() {
  return null;
}
