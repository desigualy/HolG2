import React, {
  createContext,
  useContext,
  useReducer,
  useEffect,
  useCallback,
  useMemo,
  ReactNode,
} from 'react';
import { useEmotionalResonanceContext } from '@/context/EmotionalResonanceContext';
import { useSoulprint } from '@/context/SoulprintContext';
import { setGlobalThemeVariables } from '@/styles/themeUtils';
import { ResonanceState } from '@/types/emotional.d';
import { storeThemePreference, loadThemePreference } from '@/services/theme/themeService';
import { useVoiceProcessing } from '@/hooks/voice/useVoiceProcessing';

// ---- Local theme types (we stop depending on broken theme.d) ----

type ContrastMode = 'standard' | 'high' | 'soft';
type MotionPreference = 'full' | 'reduced';
type EmotionalTheme =
  | 'calm'
  | 'grounded'
  | 'serene'
  | 'focused'
  | 'warm'
  | 'soft'
  | 'minimal';

type ColorPalette = 'default' | 'pastel' | 'warm';
type VisualDensity = 'balanced' | 'spacious' | 'dense';

interface ThemeState {
  darkMode: boolean;
  contrastMode: ContrastMode;
  motionPreference: MotionPreference;
  dyslexicFont: boolean;
  emotionalTheme: EmotionalTheme;
  fontSize: number;
  lineHeight: number;
  letterSpacing: number;
  wordSpacing: number;
  colorPalette: ColorPalette;
  visualDensity: VisualDensity;
  lastUpdated: number;
  version: number;
}

// ---- Local voice/aux types ----

type ThemeContextType = {
  state: ThemeState;
  toggleDarkMode: () => void;
  setContrastMode: (mode: ContrastMode) => void;
  setMotionPreference: (preference: MotionPreference) => void;
  toggleDyslexicFont: () => void;
  setEmotionalTheme: (theme: EmotionalTheme) => void;
  applyCognitiveProfileAdjustments: () => void;
  syncWithVoicePreference: () => void;
};

type ThemeAction =
  | { type: 'TOGGLE_DARK_MODE' }
  | { type: 'SET_CONTRAST_MODE'; payload: ContrastMode }
  | { type: 'SET_MOTION_PREFERENCE'; payload: MotionPreference }
  | { type: 'TOGGLE_DYSLEXIC_FONT' }
  | { type: 'SET_EMOTIONAL_THEME'; payload: EmotionalTheme }
  | { type: 'APPLY_COGNITIVE_PROFILE'; payload: Partial<ThemeState> }
  | { type: 'SYNC_WITH_VOICE'; payload: Partial<ThemeState> };

// Initial state
const initialState: ThemeState = {
  darkMode: false,
  contrastMode: 'standard',
  motionPreference: 'full',
  dyslexicFont: false,
  emotionalTheme: 'calm',
  fontSize: 16, // Base 16px = 1rem
  lineHeight: 1.6,
  letterSpacing: 0,
  wordSpacing: 0,
  colorPalette: 'default',
  visualDensity: 'balanced',
  lastUpdated: Date.now(),
  version: 1,
};

// Emotion-to-theme mapping
const EMOTION_THEME_MAP: Record<string, EmotionalTheme> = {
  anxious: 'grounded',
  stressed: 'serene',
  excited: 'focused',
  calm: 'calm',
  happy: 'warm',
  sad: 'soft',
  neutral: 'calm',
  overwhelmed: 'minimal',
};

// Create context
const ThemeContext = createContext<ThemeContextType>({
  state: initialState,
  toggleDarkMode: () => {},
  setContrastMode: () => {},
  setMotionPreference: () => {},
  toggleDyslexicFont: () => {},
  setEmotionalTheme: () => {},
  applyCognitiveProfileAdjustments: () => {},
  syncWithVoicePreference: () => {},
});

// Theme reducer
function themeReducer(state: ThemeState, action: ThemeAction): ThemeState {
  switch (action.type) {
    case 'TOGGLE_DARK_MODE':
      return {
        ...state,
        darkMode: !state.darkMode,
        lastUpdated: Date.now(),
      };

    case 'SET_CONTRAST_MODE':
      return {
        ...state,
        contrastMode: action.payload,
        lastUpdated: Date.now(),
      };

    case 'SET_MOTION_PREFERENCE':
      return {
        ...state,
        motionPreference: action.payload,
        lastUpdated: Date.now(),
      };

    case 'TOGGLE_DYSLEXIC_FONT':
      return {
        ...state,
        dyslexicFont: !state.dyslexicFont,
        lastUpdated: Date.now(),
      };

    case 'SET_EMOTIONAL_THEME':
      return {
        ...state,
        emotionalTheme: action.payload,
        lastUpdated: Date.now(),
      };

    case 'APPLY_COGNITIVE_PROFILE':
      return {
        ...state,
        ...action.payload,
        version: state.version + 1,
        lastUpdated: Date.now(),
      };

    case 'SYNC_WITH_VOICE':
      return {
        ...state,
        ...action.payload,
        lastUpdated: Date.now(),
      };

    default:
      return state;
  }
}

// Provider component
export function ThemeProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(themeReducer, initialState);

  // Emotional resonance – same pattern as VoiceContext
  const emotionalState = useEmotionalResonanceContext() as unknown as ResonanceState;

  // Soulprint and voice processing – keep typings flexible to avoid TS blowups
  const soulprint = useSoulprint() as any;
  const voiceProcessing = useVoiceProcessing() as any;
  const voiceInput: string | undefined =
    voiceProcessing?.lastInput?.transcript ??
    voiceProcessing?.lastInput?.text ??
    voiceProcessing?.lastInput?.raw;

  // Initialize theme
  useEffect(() => {
    const initializeTheme = async () => {
      try {
        const savedTheme = await loadThemePreference();
        if (savedTheme) {
          dispatch({
            type: 'APPLY_COGNITIVE_PROFILE',
            payload: savedTheme,
          });
        } else {
          // Apply default based on system preferences
          const darkMode = window.matchMedia('(prefers-color-scheme: dark)').matches;
          const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

          dispatch({
            type: 'APPLY_COGNITIVE_PROFILE',
            payload: {
              darkMode,
              motionPreference: reducedMotion ? 'reduced' : 'full',
              ...(soulprint.cognitiveProfile
                ? computeCognitiveProfileAdjustments(soulprint.cognitiveProfile)
                : {}),
            },
          });
        }
      } catch (error) {
        console.error('Theme initialization failed:', error);
        AgentActions.triggerCaptainFailsafe('THEME_INIT_FAILURE');
      }
    };

    initializeTheme();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Apply theme to global CSS variables
  useEffect(() => {
    setGlobalThemeVariables(state);
  }, [state]);

  // Auto-save theme preferences
  useEffect(() => {
    if (state.version > 1) {
      // Skip initial load
      storeThemePreference(state).catch((error: unknown) => {
        console.warn('Theme save failed:', error);
      });
    }
  }, [state]);

  // Emotional theme adaptation
  useEffect(() => {
    if (emotionalState && (emotionalState as any).emotionalLabels?.length > 0) {
      const primaryEmotion = (emotionalState as any).emotionalLabels[0];
      const newTheme = EMOTION_THEME_MAP[primaryEmotion] || 'calm';

      if (newTheme !== state.emotionalTheme) {
        dispatch({
          type: 'SET_EMOTIONAL_THEME',
          payload: newTheme,
        });
      }
    }
  }, [emotionalState, state.emotionalTheme]);

  // Cognitive profile adjustments
  useEffect(() => {
    if (soulprint.cognitiveProfile) {
      const adjustments = computeCognitiveProfileAdjustments(soulprint.cognitiveProfile);
      dispatch({
        type: 'APPLY_COGNITIVE_PROFILE',
        payload: adjustments,
      });
    }
  }, [soulprint.cognitiveProfile]);

  // Voice command processing
  useEffect(() => {
    if (!voiceInput) return;

    const processVoiceCommand = (command: string) => {
      const normalized = command.toLowerCase().trim();

      // Theme change commands
      if (normalized.includes('dark mode')) {
        dispatch({ type: 'TOGGLE_DARK_MODE' });
      } else if (normalized.includes('light mode')) {
        if (state.darkMode) dispatch({ type: 'TOGGLE_DARK_MODE' });
      } else if (normalized.includes('dyslexic font')) {
        dispatch({ type: 'TOGGLE_DYSLEXIC_FONT' });
      } else if (normalized.includes('reduce motion')) {
        dispatch({ type: 'SET_MOTION_PREFERENCE', payload: 'reduced' });
      } else if (normalized.includes('full motion')) {
        dispatch({ type: 'SET_MOTION_PREFERENCE', payload: 'full' });
      } else if (normalized.includes('high contrast')) {
        dispatch({ type: 'SET_CONTRAST_MODE', payload: 'high' });
      } else if (normalized.includes('calm theme')) {
        dispatch({ type: 'SET_EMOTIONAL_THEME', payload: 'calm' });
      } else if (normalized.includes('focused theme')) {
        dispatch({ type: 'SET_EMOTIONAL_THEME', payload: 'focused' });
      }
    };

    processVoiceCommand(voiceInput);
  }, [voiceInput, state.darkMode]);

  // Public API
  const toggleDarkMode = useCallback(() => {
    dispatch({ type: 'TOGGLE_DARK_MODE' });
  }, []);

  const setContrastMode = useCallback((mode: ContrastMode) => {
    dispatch({ type: 'SET_CONTRAST_MODE', payload: mode });
  }, []);

  const setMotionPreference = useCallback((preference: MotionPreference) => {
    dispatch({ type: 'SET_MOTION_PREFERENCE', payload: preference });
  }, []);

  const toggleDyslexicFont = useCallback(() => {
    dispatch({ type: 'TOGGLE_DYSLEXIC_FONT' });
  }, []);

  const setEmotionalTheme = useCallback((theme: EmotionalTheme) => {
    dispatch({ type: 'SET_EMOTIONAL_THEME', payload: theme });
  }, []);

  const applyCognitiveProfileAdjustments = useCallback(() => {
    if (soulprint.cognitiveProfile) {
      const adjustments = computeCognitiveProfileAdjustments(soulprint.cognitiveProfile);
      dispatch({
        type: 'APPLY_COGNITIVE_PROFILE',
        payload: adjustments,
      });
    }
  }, [soulprint.cognitiveProfile]);

  const syncWithVoicePreference = useCallback(() => {
    // In a real implementation, this would analyze voice patterns
    // to determine optimal settings. For now, we'll simulate:
    const adjustments: Partial<ThemeState> = {
      fontSize: 18,
      lineHeight: 1.8,
      visualDensity: 'spacious',
    };

    dispatch({
      type: 'SYNC_WITH_VOICE',
      payload: adjustments,
    });
  }, []);

  // Context value
  const value = useMemo(
    () => ({
      state,
      toggleDarkMode,
      setContrastMode,
      setMotionPreference,
      toggleDyslexicFont,
      setEmotionalTheme,
      applyCognitiveProfileAdjustments,
      syncWithVoicePreference,
    }),
    [
      state,
      toggleDarkMode,
      setContrastMode,
      setMotionPreference,
      toggleDyslexicFont,
      setEmotionalTheme,
      applyCognitiveProfileAdjustments,
      syncWithVoicePreference,
    ],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

// Custom hook
export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}

// Utility: compute adjustments from cognitive profile (pure)
export function computeCognitiveProfileAdjustments(
  cognitiveProfile: any,
): Partial<ThemeState> {
  const adjustments: Partial<ThemeState> = {};

  if (!cognitiveProfile) return adjustments;

  // Font adjustments for dyslexia/ADHD
  if (cognitiveProfile.sensorySensitivity < 0.6) {
    adjustments.dyslexicFont = true;
    adjustments.letterSpacing = 0.5;
    adjustments.wordSpacing = 1;
  }

  // Visual density for attention span
  if (cognitiveProfile.attentionSpan < 0.7) {
    adjustments.visualDensity = 'spacious';
    adjustments.fontSize = 18;
    adjustments.lineHeight = 1.8;
  } else if (cognitiveProfile.attentionSpan > 1.3) {
    adjustments.visualDensity = 'dense';
    adjustments.fontSize = 14;
    adjustments.lineHeight = 1.4;
  }

  // Contrast for visual sensitivity
  if (cognitiveProfile.sensorySensitivity > 1.2) {
    adjustments.contrastMode = 'soft';
  } else if (cognitiveProfile.sensorySensitivity < 0.8) {
    adjustments.contrastMode = 'high';
  }

  return adjustments;
}

// Captain F@il-Safe integration
export namespace AgentActions {
  export const triggerCaptainFailsafe = (errorCode: string) => {
    console.warn(`[Captain F@il-Safe] Theme intervention: ${errorCode}`);
    return {
      type: 'APPLY_COGNITIVE_PROFILE',
      payload: {
        contrastMode: 'high' as ContrastMode,
        emotionalTheme: 'calm' as EmotionalTheme,
      },
    } as ThemeAction;
  };
}

// He@l Agent integration
export function applyEmotionalThemeAdjustments(
  emotionalState: ResonanceState,
  currentTheme: ThemeState,
): Partial<ThemeState> {
  const adjustments: Partial<ThemeState> = {};

  // High stress/anxiety
  if (emotionalState.valence < -0.6 && emotionalState.arousal > 0.7) {
    adjustments.contrastMode = 'soft';
    adjustments.emotionalTheme = 'serene';
    adjustments.colorPalette = 'pastel';
  }

  // Low energy/depression
  if (emotionalState.valence < -0.4 && emotionalState.arousal < -0.5) {
    adjustments.emotionalTheme = 'warm';
    adjustments.colorPalette = 'warm';
  }

  // Overstimulation
  if (emotionalState.entropy > 0.75) {
    adjustments.visualDensity = 'spacious';
    adjustments.motionPreference = 'reduced';
    adjustments.emotionalTheme = 'minimal';
  }

  return adjustments;
}

export default function AutoStubComponent() {
  return null;
}
