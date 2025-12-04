import React, {
  createContext,
  useContext,
  useReducer,
  useEffect,
  useCallback,
  useMemo,
  ReactNode,
} from 'react';
import { v5 as uuidv5 } from 'uuid';
import { useSession } from '@/context/SessionContext';
import { useEmotionalResonanceContext } from '@/context/EmotionalResonanceContext';
import { ResonanceState } from '@/types/emotional.d';
import { useVoiceProcessing } from '@/hooks/voice/useVoiceProcessing';

// Namespace UUID for deterministic soulprint generation
const SOULPRINT_NAMESPACE = '1b671a64-40d5-491e-99b0-da01ff1f3341';
const SOULPRINT_STORAGE_KEY = 'holidaygo2_soulprint_v1';

// ---- Local soulprint types (decoupled from broken soulprint.d) ----

interface EmotionalBaseline {
  valence: number;
  arousal: number;
  dominance: number;
  entropyThreshold: number;
  driftTolerance: number;
}

type InteractionType = 'voice_command' | 'click' | 'navigation' | string;

interface InteractionPattern {
  type: InteractionType;
  timestamp: number;
  metadata?: Record<string, any>;
}

interface DeviceProfile {
  userAgent: string;
  screenRes: string;
  timezone: string;
  colorDepth: number;
  deviceMemory: number;
  connectionType: string;
  timestamp: number;
}

interface CognitiveProfile {
  processingSpeed: number;
  memoryRecall: number;
  sensorySensitivity: number;
  attentionSpan: number;
}

interface Soulprint {
  id: string;
  emotionalBaseline: EmotionalBaseline;
  interactionPatterns: InteractionPattern[];
  recoveryTokens: string[];
  continuityScore: number;
  lastDeviceProfile: DeviceProfile | null;
  cognitiveProfile: CognitiveProfile;
  resonanceFrequency: number;
  lastUpdated: number;
  version: number;
}

// Context types
type SoulprintContextType = {
  soulprint: Soulprint;
  updateBaseline: (vector: Partial<EmotionalBaseline>) => void;
  recordInteraction: (pattern: InteractionPattern) => void;
  generateRecoveryToken: () => string;
  recoverFromToken: (token: string) => Promise<boolean>;
  evolveSoulprint: () => void;
};

type SoulprintAction =
  | { type: 'INITIALIZE_SOULPRINT'; payload: Soulprint }
  | { type: 'UPDATE_BASELINE'; payload: Partial<EmotionalBaseline> }
  | { type: 'RECORD_INTERACTION'; payload: InteractionPattern }
  | { type: 'ADD_RECOVERY_TOKEN'; payload: string }
  | { type: 'EVOLVE_SOULPRINT' }
  | { type: 'CAPTAIN_INTERVENTION'; payload: Partial<Soulprint> };

// Initial soulprint state
const initialSoulprint: Soulprint = {
  id: '',
  emotionalBaseline: {
    valence: 0,
    arousal: 0,
    dominance: 0,
    entropyThreshold: 0.65,
    driftTolerance: 0.55,
  },
  interactionPatterns: [],
  recoveryTokens: [],
  continuityScore: 1.0,
  lastDeviceProfile: null,
  cognitiveProfile: {
    processingSpeed: 1.0,
    memoryRecall: 1.0,
    sensorySensitivity: 1.0,
    attentionSpan: 1.0,
  },
  resonanceFrequency: 0.5,
  lastUpdated: Date.now(),
  version: 1,
};

// Create context
const SoulprintContext = createContext<SoulprintContextType>({
  soulprint: initialSoulprint,
  updateBaseline: () => {},
  recordInteraction: () => {},
  generateRecoveryToken: () => '',
  recoverFromToken: async () => false,
  evolveSoulprint: () => {},
});

// ---- Reducer ----

function computeCognitiveAdjustmentsFromState(state: Soulprint): CognitiveProfile {
  const interactions = state.interactionPatterns.length;

  const processingSpeed =
    interactions > 50
      ? Math.min(1.2, state.cognitiveProfile.processingSpeed + 0.05)
      : Math.max(0.8, state.cognitiveProfile.processingSpeed - 0.01);

  const memoryRecall =
    interactions > 30
      ? Math.min(1.2, state.cognitiveProfile.memoryRecall + 0.03)
      : Math.max(0.8, state.cognitiveProfile.memoryRecall - 0.01);

  const sensorySensitivity =
    interactions > 40
      ? Math.max(0.7, state.cognitiveProfile.sensorySensitivity - 0.05)
      : state.cognitiveProfile.sensorySensitivity;

  const attentionSpan =
    interactions > 60
      ? Math.min(1.3, state.cognitiveProfile.attentionSpan + 0.05)
      : Math.max(0.7, state.cognitiveProfile.attentionSpan - 0.01);

  return {
    processingSpeed,
    memoryRecall,
    sensorySensitivity,
    attentionSpan,
  };
}

function soulprintReducer(state: Soulprint, action: SoulprintAction): Soulprint {
  switch (action.type) {
    case 'INITIALIZE_SOULPRINT':
      return action.payload;

    case 'UPDATE_BASELINE':
      return {
        ...state,
        emotionalBaseline: {
          ...state.emotionalBaseline,
          ...action.payload,
        },
        lastUpdated: Date.now(),
      };

    case 'RECORD_INTERACTION': {
      const newPatterns = [...state.interactionPatterns, action.payload];
      if (newPatterns.length > 100) newPatterns.shift();

      return {
        ...state,
        interactionPatterns: newPatterns,
        lastUpdated: Date.now(),
      };
    }

    case 'ADD_RECOVERY_TOKEN':
      return {
        ...state,
        recoveryTokens: [...state.recoveryTokens, action.payload],
        lastUpdated: Date.now(),
      };

    case 'EVOLVE_SOULPRINT': {
      const daysActive = (Date.now() - state.lastUpdated) / (1000 * 60 * 60 * 24);
      const interactionFactor = Math.min(1, state.interactionPatterns.length / 50);
      const newContinuity = Math.max(
        0.1,
        state.continuityScore * 0.99 ** daysActive + interactionFactor * 0.05,
      );

      const newCognitiveProfile = computeCognitiveAdjustmentsFromState(state);

      return {
        ...state,
        version: state.version + 1,
        continuityScore: newContinuity,
        cognitiveProfile: newCognitiveProfile,
        lastUpdated: Date.now(),
      };
    }

    case 'CAPTAIN_INTERVENTION':
      return {
        ...state,
        ...action.payload,
        lastUpdated: Date.now(),
      };

    default:
      return state;
  }
}

// ---- Local persistence helpers ----

async function storeSoulprintLocal(soulprint: Soulprint): Promise<void> {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SOULPRINT_STORAGE_KEY, JSON.stringify(soulprint));
  } catch (error) {
    console.warn('Soulprint local store failed:', error);
  }
}

async function retrieveSoulprintLocal(): Promise<Soulprint | null> {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(SOULPRINT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed as Soulprint;
  } catch (error) {
    console.warn('Soulprint local retrieve failed:', error);
    return null;
  }
}

// token-based restore – for now, we just ignore token and load single stored profile
async function retrieveSoulprintByTokenLocal(_token: string): Promise<Soulprint | null> {
  return retrieveSoulprintLocal();
}

// DogsBod-i sync stub – wire to backend later
async function syncSoulprintLocal(_soulprint: Soulprint): Promise<void> {
  return;
}

// ---- Provider ----

export function SoulprintProvider({ children }: { children: ReactNode }) {
  const [soulprint, dispatch] = useReducer(soulprintReducer, initialSoulprint);

  const session = useSession() as any;
  const emotionalState = useEmotionalResonanceContext() as unknown as ResonanceState;
  const voiceProcessing = useVoiceProcessing() as any;

  const voiceInput: string | undefined =
    voiceProcessing?.voiceInput ??
    voiceProcessing?.lastInput?.transcript ??
    voiceProcessing?.lastInput?.text ??
    voiceProcessing?.lastInput?.raw;

  // Initialize soulprint
  useEffect(() => {
    const initializeSoulprint = async () => {
      try {
        const storedSoulprint = await retrieveSoulprintLocal();

        if (storedSoulprint) {
          dispatch({ type: 'INITIALIZE_SOULPRINT', payload: storedSoulprint });
        } else {
          const deviceProfile = captureDeviceProfile();
          const newId = generateSoulprintId(deviceProfile);

          const fresh: Soulprint = {
            ...initialSoulprint,
            id: newId,
            lastDeviceProfile: deviceProfile,
            lastUpdated: Date.now(),
          };

          dispatch({
            type: 'INITIALIZE_SOULPRINT',
            payload: fresh,
          });
        }
      } catch (error: unknown) {
        console.error('Soulprint initialization failed:', error);
        AgentActions.triggerCaptainFailsafe('SOULPRINT_INIT_FAILURE');
      }
    };

    initializeSoulprint();
  }, []);

  // Auto-save soulprint changes
  useEffect(() => {
    if (!soulprint.id) return;

    const saveSoulprint = () => {
      storeSoulprintLocal(soulprint).catch((error: unknown) => {
        console.warn('Soulprint save failed:', error);
        AgentActions.triggerCaptainFailsafe('SOULPRINT_SAVE_FAILURE');
      });
    };

    saveSoulprint();
    const interval = setInterval(saveSoulprint, 60000); // Every minute

    return () => {
      clearInterval(interval);
      saveSoulprint();
    };
  }, [soulprint]);

  // Background syncing with DogsBod-i (no-op for now)
  useEffect(() => {
    if (soulprint.id && session?.state?.isActive) {
      const syncInterval = setInterval(() => {
        syncSoulprintLocal(soulprint).catch((error: unknown) => {
          console.warn('Background soulprint sync failed:', error);
        });
      }, 300000); // Every 5 minutes

      return () => clearInterval(syncInterval);
    }
  }, [soulprint, session?.state?.isActive]);

  // Emotional baseline adaptation
  useEffect(() => {
    if (!emotionalState || !soulprint.id) return;

    const baseline = soulprint.emotionalBaseline;
    const { valence, arousal } = emotionalState;

    // dominance might not exist on ResonanceState – treat as optional
    const dominance: number =
      (emotionalState as any).dominance ?? baseline.dominance;

    const valenceDiff = Math.abs(valence - baseline.valence);
    const arousalDiff = Math.abs(arousal - baseline.arousal);

    if (valenceDiff > 0.15 || arousalDiff > 0.2) {
      const newValence =
        baseline.valence + (valence - baseline.valence) * 0.1;
      const newArousal =
        baseline.arousal + (arousal - baseline.arousal) * 0.1;
      const newDominance =
        baseline.dominance + (dominance - baseline.dominance) * 0.1;

      dispatch({
        type: 'UPDATE_BASELINE',
        payload: {
          valence: newValence,
          arousal: newArousal,
          dominance: newDominance,
        },
      });
    }
  }, [emotionalState, soulprint.id, soulprint.emotionalBaseline]);

  // Record voice interactions
  useEffect(() => {
    if (!voiceInput || !soulprint.id) return;

    dispatch({
      type: 'RECORD_INTERACTION',
      payload: {
        type: 'voice_command',
        timestamp: Date.now(),
        metadata: {
          length: voiceInput.length,
          complexity: Math.min(1, voiceInput.split(' ').length / 20),
          emotionalContext: (emotionalState as any)?.emotionalLabels
            ? [...(emotionalState as any).emotionalLabels]
            : [],
        },
      },
    });
  }, [voiceInput, soulprint.id, emotionalState]);

  // Soulprint evolution (daily)
  useEffect(() => {
    const evolveDaily = () => {
      if (soulprint.id) {
        dispatch({ type: 'EVOLVE_SOULPRINT' });
      }
    };

    const now = new Date();
    const nextEvolve = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate() + 1,
      3,
      0,
      0,
    );
    const timeUntilEvolve = nextEvolve.getTime() - now.getTime();

    const timer = setTimeout(() => {
      evolveDaily();
      setInterval(evolveDaily, 24 * 60 * 60 * 1000);
    }, timeUntilEvolve);

    return () => clearTimeout(timer);
  }, [soulprint.id]);

  // Public API
  const updateBaseline = useCallback((vector: Partial<EmotionalBaseline>) => {
    dispatch({ type: 'UPDATE_BASELINE', payload: vector });
  }, []);

  const recordInteraction = useCallback((pattern: InteractionPattern) => {
    dispatch({ type: 'RECORD_INTERACTION', payload: pattern });
  }, []);

  const generateRecoveryToken = useCallback((): string => {
    const token = `soul-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    dispatch({ type: 'ADD_RECOVERY_TOKEN', payload: token });
    return token;
  }, []);

  const recoverFromToken = useCallback(
    async (token: string): Promise<boolean> => {
      try {
        if (!soulprint.recoveryTokens.includes(token)) {
          console.warn('Invalid recovery token:', token);
          return false;
        }

        const recovered = await retrieveSoulprintByTokenLocal(token);
        if (recovered) {
          dispatch({
            type: 'CAPTAIN_INTERVENTION',
            payload: recovered,
          });
          return true;
        }
        return false;
      } catch (error: unknown) {
        console.error('Soulprint recovery failed:', error);
        AgentActions.triggerCaptainFailsafe('SOULPRINT_RECOVERY_FAILURE');
        return false;
      }
    },
    [soulprint.recoveryTokens],
  );

  const evolveSoulprint = useCallback(() => {
    dispatch({ type: 'EVOLVE_SOULPRINT' });
  }, []);

  const value = useMemo(
    () => ({
      soulprint,
      updateBaseline,
      recordInteraction,
      generateRecoveryToken,
      recoverFromToken,
      evolveSoulprint,
    }),
    [
      soulprint,
      updateBaseline,
      recordInteraction,
      generateRecoveryToken,
      recoverFromToken,
      evolveSoulprint,
    ],
  );

  return (
    <SoulprintContext.Provider value={value}>
      {children}
    </SoulprintContext.Provider>
  );
}

// Custom hook
export function useSoulprint() {
  const context = useContext(SoulprintContext);
  if (!context) {
    throw new Error('useSoulprint must be used within a SoulprintProvider');
  }
  return context;
}

// Utility functions
function generateSoulprintId(device: DeviceProfile): string {
  const seed = `${device.userAgent}-${device.screenRes}-${device.timezone}-${Date.now()}`;
  return uuidv5(seed, SOULPRINT_NAMESPACE);
}

function captureDeviceProfile(): DeviceProfile {
  return {
    userAgent: navigator.userAgent,
    screenRes: `${window.screen.width}x${window.screen.height}`,
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    colorDepth: window.screen.colorDepth,
    deviceMemory: (navigator as any).deviceMemory || 0,
    connectionType: (navigator as any).connection?.effectiveType || 'unknown',
    timestamp: Date.now(),
  };
}

// Captain F@il-Safe integration
export namespace AgentActions {
  export const triggerCaptainFailsafe = (errorCode: string) => {
    console.warn(`[Captain F@il-Safe] Soulprint intervention: ${errorCode}`);
  };
}

// He@l Agent integration
export function applyEmotionalSafeguards(
  soulprint: Soulprint,
  emotionalState: ResonanceState,
): Partial<Soulprint> {
  // High distress
  if (emotionalState.valence < -0.7 && emotionalState.arousal > 0.8) {
    return {
      cognitiveProfile: {
        ...soulprint.cognitiveProfile,
        sensorySensitivity: Math.min(
          1,
          soulprint.cognitiveProfile.sensorySensitivity * 0.8,
        ),
      },
    };
  }

  // Cognitive overload
  if (emotionalState.entropy > soulprint.emotionalBaseline.entropyThreshold) {
    return {
      cognitiveProfile: {
        ...soulprint.cognitiveProfile,
        processingSpeed: Math.max(
          0.5,
          soulprint.cognitiveProfile.processingSpeed * 0.9,
        ),
      },
    };
  }

  return {};
}

export default function AutoStubComponent() {
  return null;
}
