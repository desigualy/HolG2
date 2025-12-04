'use client';

import React, {
  createContext,
  useContext,
  useReducer,
  useEffect,
  useCallback,
  useRef,
} from 'react';
import { v4 as uuidv4 } from 'uuid';
import { clamp } from '@/utils/math';
import { EmotionalState, ResonanceVector } from '@/types/emotional';
import { Soulprint, SoulprintSession, CognitiveMetrics } from '@/types/soulprint';

/**
 * Local neurodiverse-aware timestamp helper.
 * Keep it simple: numeric ms since epoch, used consistently
 * for all timestamps in this context.
 */
const neurodiverseTime = (): number => Date.now();

// Oracle resonance interface
interface OracleResonance {
  stability: number;
  tone: 'calm' | 'anxious' | 'excited' | 'overwhelmed' | 'fatigued';
  vector: ResonanceVector;
}

// Soulprint state
interface SoulprintState {
  // Core identity
  id: string;
  sessionId: string;
  isInitialized: boolean;

  // Emotional state
  currentEmotion: EmotionalState;
  emotionalHistory: EmotionalState[];

  // Cognitive metrics
  cognitiveMetrics: CognitiveMetrics;

  // Session data
  currentSession: SoulprintSession;
  sessionHistory: SoulprintSession[];

  // Resonance synchronization
  oracleResonance: OracleResonance | null;
  lastSync: number;
  syncInProgress: boolean;

  // Security
  isEncrypted: boolean;
  lastBackup: number;
}

// Soulprint actions
type SoulprintAction =
  | { type: 'INITIALIZE_SOULPRINT'; payload: { id: string; sessionId: string } }
  | { type: 'UPDATE_EMOTIONAL_STATE'; payload: EmotionalState }
  | { type: 'UPDATE_COGNITIVE_METRICS'; payload: Partial<CognitiveMetrics> }
  | { type: 'START_SESSION'; payload: string | { sessionType: string } }
  | { type: 'END_SESSION'; payload: string | { exitReason: string } }
  | { type: 'SYNC_WITH_ORACLE'; payload: OracleResonance }
  | { type: 'SET_SYNC_STATUS'; payload: boolean }
  | { type: 'BACKUP_SOULPRINT' }
  | { type: 'RESET_SOULPRINT' }
  | { type: 'ENCRYPT_SOULPRINT' }
  | { type: 'DECRYPT_SOULPRINT' };

// Initial state
const initialSoulprintState: SoulprintState = {
  id: '',
  sessionId: '',
  isInitialized: false,
  currentEmotion: {
    id: uuidv4(),
    timestamp: neurodiverseTime(),
    dimensions: {
      calmness: 0.5,
      anxiety: 0.2,
      overwhelm: 0.1,
      excitement: 0.3,
      fatigue: 0.1,
    },
    resonanceVector: [0.5, 0.2, 0.1, 0.3, 0.1],
    stability: 0.8,
    metadata: {
      source: 'soulprint_init',
      neurodiversityFactor: 0.3,
    },
  },
  emotionalHistory: [],
  cognitiveMetrics: {
    load: 0.3,
    focus: 0.7,
    processingSpeed: 1.0,
    memoryRetention: 0.8,
    decisionFatigue: 0.2,
    timestamp: neurodiverseTime(),
  },
  currentSession: {
    id: '',
    startTime: 0,
    endTime: 0,
    sessionType: 'unknown',
    emotionalTrajectory: [],
    cognitiveSnapshots: [],
    exitReason: '',
    duration: 0,
  },
  sessionHistory: [],
  oracleResonance: null,
  lastSync: 0,
  syncInProgress: false,
  isEncrypted: false,
  lastBackup: 0,
};

// Soulprint context
const SoulprintContext = createContext<{
  state: SoulprintState;
  dispatch: React.Dispatch<SoulprintAction>;
  initializeSoulprint: (userData?: Partial<Soulprint>) => Promise<void>;
  updateEmotionalState: (emotion: EmotionalState) => void;
  updateCognitiveMetrics: (metrics: Partial<CognitiveMetrics>) => void;
  startSession: (sessionType: string) => void;
  endSession: (exitReason: string) => void;
  syncWithOracle: () => Promise<void>;
  backupSoulprint: () => Promise<void>;
  resetSoulprint: () => void;
  getEmotionalTrend: () => 'improving' | 'declining' | 'stable';
  getCognitiveLoadAlert: () => 'low' | 'medium' | 'high' | 'critical';
} | null>(null);

// Soulprint reducer with emotional resonance logic
function soulprintReducer(
  state: SoulprintState,
  action: SoulprintAction,
): SoulprintState {
  switch (action.type) {
    case 'INITIALIZE_SOULPRINT':
      return {
        ...state,
        id: action.payload.id,
        sessionId: action.payload.sessionId,
        isInitialized: true,
        currentSession: {
          ...state.currentSession,
          id: action.payload.sessionId,
          startTime: neurodiverseTime(),
          sessionType: 'primary',
        },
      };

    case 'UPDATE_EMOTIONAL_STATE': {
      const newEmotionalHistory = [...state.emotionalHistory, action.payload];
      if (newEmotionalHistory.length > 100) newEmotionalHistory.shift();

      return {
        ...state,
        currentEmotion: action.payload,
        emotionalHistory: newEmotionalHistory,
        currentSession: {
          ...state.currentSession,
          emotionalTrajectory: [
            ...state.currentSession.emotionalTrajectory,
            action.payload,
          ],
        },
      };
    }

    case 'UPDATE_COGNITIVE_METRICS': {
      const newMetrics: CognitiveMetrics = {
        ...state.cognitiveMetrics,
        ...action.payload,
        timestamp: neurodiverseTime(),
      };

      const newCognitiveSnapshots = [
        ...state.currentSession.cognitiveSnapshots,
        newMetrics,
      ];
      if (newCognitiveSnapshots.length > 50) newCognitiveSnapshots.shift();

      return {
        ...state,
        cognitiveMetrics: newMetrics,
        currentSession: {
          ...state.currentSession,
          cognitiveSnapshots: newCognitiveSnapshots,
        },
      };
    }

    case 'START_SESSION': {
      const sessionType =
        typeof action.payload === 'string'
          ? action.payload
          : action.payload.sessionType;

      const newSessionId = uuidv4();
      return {
        ...state,
        sessionId: newSessionId,
        currentSession: {
          id: newSessionId,
          startTime: neurodiverseTime(),
          endTime: 0,
          sessionType,
          emotionalTrajectory: [state.currentEmotion],
          cognitiveSnapshots: [state.cognitiveMetrics],
          exitReason: '',
          duration: 0,
        },
      };
    }

    case 'END_SESSION': {
      const exitReason =
        typeof action.payload === 'string'
          ? action.payload
          : action.payload.exitReason;

      const sessionEndTime = neurodiverseTime();
      const completedSession: SoulprintSession = {
        ...state.currentSession,
        endTime: sessionEndTime,
        exitReason,
        duration: sessionEndTime - state.currentSession.startTime,
      };

      return {
        ...state,
        sessionHistory: [...state.sessionHistory, completedSession],
        currentSession: initialSoulprintState.currentSession,
      };
    }

    case 'SYNC_WITH_ORACLE':
      return {
        ...state,
        oracleResonance: action.payload,
        lastSync: neurodiverseTime(),
      };

    case 'SET_SYNC_STATUS':
      return {
        ...state,
        syncInProgress: action.payload,
      };

    case 'BACKUP_SOULPRINT':
      return {
        ...state,
        lastBackup: neurodiverseTime(),
      };

    case 'RESET_SOULPRINT':
      return {
        ...initialSoulprintState,
        id: state.id, // Preserve core identity
        sessionId: uuidv4(),
      };

    case 'ENCRYPT_SOULPRINT':
      return {
        ...state,
        isEncrypted: true,
      };

    case 'DECRYPT_SOULPRINT':
      return {
        ...state,
        isEncrypted: false,
      };

    default:
      return state;
  }
}

// Soulprint provider component
export function SoulprintProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(soulprintReducer, initialSoulprintState);
  const backupIntervalRef = useRef<NodeJS.Timeout>();
  const syncIntervalRef = useRef<NodeJS.Timeout>();

  // Restore soulprint from secure storage
  const restoreSoulprint = useCallback(
    async (soulprintId: string): Promise<Soulprint | null> => {
      try {
        const encryptedData = localStorage.getItem(
          `soulprint_backup_${soulprintId}`,
        );
        if (!encryptedData) return null;

        const decryptedJson = await decryptString(encryptedData);
        return JSON.parse(decryptedJson) as Soulprint;
      } catch (error) {
        console.error('Failed to restore soulprint:', error);
        return null;
      }
    },
    [],
  );

  // Initialize soulprint on mount
  const initializeSoulprint = useCallback(
    async (userData?: Partial<Soulprint>) => {
      try {
        const soulprintId = userData?.id || uuidv4();
        const sessionId = uuidv4();

        dispatch({
          type: 'INITIALIZE_SOULPRINT',
          payload: { id: soulprintId, sessionId },
        });

        const storedSoulprint = await restoreSoulprint(soulprintId);
        if (storedSoulprint) {
          console.log('Soulprint restored from storage');
          // Rehydration via actions would go here if needed.
        }

        backupIntervalRef.current = setInterval(() => {
          void backupSoulprint();
        }, 5 * 60 * 1000);

        syncIntervalRef.current = setInterval(() => {
          void syncWithOracle();
        }, 2 * 60 * 1000);
      } catch (error) {
        console.error('Failed to initialize soulprint:', error);
        dispatch({
          type: 'INITIALIZE_SOULPRINT',
          payload: { id: uuidv4(), sessionId: uuidv4() },
        });
      }
    },
    [restoreSoulprint],
  );

  // Update emotional state
  const updateEmotionalState = useCallback((emotion: EmotionalState) => {
    dispatch({
      type: 'UPDATE_EMOTIONAL_STATE',
      payload: emotion,
    });
  }, []);

  // Update cognitive metrics
  const updateCognitiveMetrics = useCallback(
    (metrics: Partial<CognitiveMetrics>) => {
      dispatch({
        type: 'UPDATE_COGNITIVE_METRICS',
        payload: metrics,
      });
    },
    [],
  );

  // Start new session
  const startSession = useCallback((sessionType: string) => {
    dispatch({
      type: 'START_SESSION',
      payload: sessionType,
    });
  }, []);

  // End current session
  const endSession = useCallback((exitReason: string) => {
    dispatch({
      type: 'END_SESSION',
      payload: exitReason,
    });
  }, []);

  // Calculate dominant emotional tone
  const calculateDominantTone = useCallback(
    (emotion: EmotionalState): OracleResonance['tone'] => {
      const { dimensions } = emotion;
      const tones = [
        { name: 'calm' as const, value: dimensions.calmness },
        { name: 'anxious' as const, value: dimensions.anxiety },
        { name: 'excited' as const, value: dimensions.excitement },
        { name: 'overwhelmed' as const, value: dimensions.overwhelm },
        { name: 'fatigued' as const, value: dimensions.fatigue },
      ];

      return tones.reduce((max, tone) =>
        tone.value > max.value ? tone : max,
      ).name;
    },
    [],
  );

  // Sync with Oracle resonance stabilizer
  const syncWithOracle = useCallback(async () => {
    if (state.syncInProgress) return;

    try {
      dispatch({ type: 'SET_SYNC_STATUS', payload: true });

      const mockOracleResonance: OracleResonance = {
        stability: clamp(
          state.currentEmotion.stability +
            (Math.random() * 0.2 - 0.1),
          0.1,
          0.95,
        ),
        tone: calculateDominantTone(state.currentEmotion),
        vector: state.currentEmotion.resonanceVector,
      };

      dispatch({
        type: 'SYNC_WITH_ORACLE',
        payload: mockOracleResonance,
      });

      if (mockOracleResonance.stability < 0.3) {
        console.warn(
          'Oracle: Low stability detected, activating Cmatrix overlay',
        );
      }
    } catch (error) {
      console.error('Failed to sync with Oracle:', error);
    } finally {
      dispatch({ type: 'SET_SYNC_STATUS', payload: false });
    }
  }, [state.currentEmotion, state.syncInProgress, calculateDominantTone]);

  // Backup soulprint to secure storage
  const backupSoulprint = useCallback(async () => {
    try {
      if (!state.id) return;

      const backupData = {
        id: state.id,
        emotionalHistory: state.emotionalHistory.slice(-20),
        cognitiveMetrics: state.cognitiveMetrics,
        sessionHistory: state.sessionHistory.slice(-10),
        timestamp: neurodiverseTime(),
      };

      const encryptedBackup = await encryptString(
        JSON.stringify(backupData),
      );
      localStorage.setItem(
        `soulprint_backup_${state.id}`,
        encryptedBackup,
      );

      dispatch({ type: 'BACKUP_SOULPRINT' });
    } catch (error) {
      console.error('Failed to backup soulprint:', error);
    }
  }, [state]);

  // Reset soulprint (with preservation of core identity)
  const resetSoulprint = useCallback(() => {
    dispatch({ type: 'RESET_SOULPRINT' });
  }, []);

  // Calculate emotional trend
  const getEmotionalTrend = useCallback(
    (): 'improving' | 'declining' | 'stable' => {
      if (state.emotionalHistory.length < 2) return 'stable';

      const recentStates = state.emotionalHistory.slice(-5);
      const calmnessTrend = calculateTrend(
        recentStates.map((s) => s.dimensions.calmness),
      );
      const anxietyTrend = calculateTrend(
        recentStates.map((s) => s.dimensions.anxiety),
      );

      if (calmnessTrend > 0.1 && anxietyTrend < -0.1) return 'improving';
      if (calmnessTrend < -0.1 && anxietyTrend > 0.1) return 'declining';
      return 'stable';
    },
    [state.emotionalHistory],
  );

  // Get cognitive load alert level
  const getCognitiveLoadAlert = useCallback(
    (): 'low' | 'medium' | 'high' | 'critical' => {
      const load = state.cognitiveMetrics.load;
      if (load < 0.3) return 'low';
      if (load < 0.6) return 'medium';
      if (load < 0.8) return 'high';
      return 'critical';
    },
    [state.cognitiveMetrics.load],
  );

  // Auto-sync when emotional state changes significantly
  useEffect(() => {
    if (state.emotionalHistory.length < 2) return;

    const previousState =
      state.emotionalHistory[state.emotionalHistory.length - 2];
    const currentState = state.currentEmotion;

    const shiftMagnitude = calculateEmotionalShift(
      previousState,
      currentState,
    );

    if (shiftMagnitude > 0.3) {
      void syncWithOracle();
    }
  }, [state.currentEmotion, state.emotionalHistory, syncWithOracle]);

  // Monitor cognitive load and trigger alerts
  useEffect(() => {
    const alertLevel = getCognitiveLoadAlert();

    if (alertLevel === 'high' || alertLevel === 'critical') {
      console.warn(
        `Cognitive load ${alertLevel}: Activating reduction protocols`,
      );

      if (typeof window !== 'undefined' && (window as any).HealMonitor) {
        (window as any).HealMonitor.notifyCognitiveStress(alertLevel);
      }
    }
  }, [state.cognitiveMetrics.load, getCognitiveLoadAlert]);

  // Cleanup intervals on unmount
  useEffect(() => {
    return () => {
      if (backupIntervalRef.current) clearInterval(backupIntervalRef.current);
      if (syncIntervalRef.current) clearInterval(syncIntervalRef.current);
    };
  }, []);

  const value = {
    state,
    dispatch,
    initializeSoulprint,
    updateEmotionalState,
    updateCognitiveMetrics,
    startSession,
    endSession,
    syncWithOracle,
    backupSoulprint,
    resetSoulprint,
    getEmotionalTrend,
    getCognitiveLoadAlert,
  };

  return (
    <SoulprintContext.Provider value={value}>
      {children}
    </SoulprintContext.Provider>
  );
}

// Hook to use soulprint context
export function useSoulprint() {
  const context = useContext(SoulprintContext);
  if (!context) {
    throw new Error('useSoulprint must be used within a SoulprintProvider');
  }
  return context;
}

// Helper function to calculate emotional shift magnitude
function calculateEmotionalShift(
  prev: EmotionalState,
  current: EmotionalState,
): number {
  const prevVector = prev.resonanceVector;
  const currentVector = current.resonanceVector;

  let sumSquaredDiffs = 0;
  for (let i = 0; i < prevVector.length; i++) {
    sumSquaredDiffs += Math.pow(currentVector[i] - prevVector[i], 2);
  }

  return Math.sqrt(sumSquaredDiffs);
}

// Calculate trend from numeric array
function calculateTrend(values: number[]): number {
  if (values.length < 2) return 0;
  const first = values[0];
  const last = values[values.length - 1];
  if (first === 0) return last === 0 ? 0 : last; // avoid divide-by-zero NaN
  return (last - first) / first;
}

/**
 * Lightweight “encryption” helpers – JSON/base64 wrapper.
 * Replace with real crypto in production.
 */
async function encryptString(plain: string): Promise<string> {
  return btoa(plain);
}

async function decryptString(payload: string): Promise<string> {
  return atob(payload);
}

// Export for testing
export { calculateEmotionalShift };

// Keeping the existing default to avoid breaking imports that expect a component.
export default function AutoStubComponent() {
  return null;
}
