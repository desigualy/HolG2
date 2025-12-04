'use client';

import React, {
  createContext,
  useContext,
  useEffect,
  useReducer,
  useCallback,
  useMemo,
} from 'react';
import { useEmotionalResonance } from '@/hooks/emotional/useEmotionalResonance';
import { useCognitiveLoad } from '@/hooks/cognitive/useCognitiveLoad';
import { clamp } from '@/utils/math';

// Emotional theme states based on Oracle resonance
export type EmotionalTheme =
  | 'calm'
  | 'anxious'
  | 'excited'
  | 'overwhelmed'
  | 'fatigued'
  | 'resonant';

// Neurodiverse theme preferences
export interface NeurodiversePreferences {
  dyslexiaMode: boolean;
  reducedMotion: boolean;
  highContrast: boolean;
  cognitiveLoadReduction: number; // 0-1 scale
  voiceFirst: boolean;
  fontSizeScale: number; // 0.8 - 1.5
  spacingScale: number; // 0.8 - 1.5
}

// Theme state interface
export interface ThemeState {
  // Core theme
  mode: 'light' | 'dark' | 'auto';
  emotionalTone: EmotionalTheme;

  // Neurodiverse preferences
  neurodiverse: NeurodiversePreferences;

  // Emotional resonance data
  resonanceIntensity: number; // 0-1 scale
  lastResonanceUpdate: number;

  // System state
  isInitialized: boolean;
  isTransitioning: boolean;
}

// Theme actions
export type ThemeAction =
  | { type: 'SET_MODE'; payload: 'light' | 'dark' | 'auto' }
  | { type: 'SET_EMOTIONAL_TONE'; payload: EmotionalTheme }
  | { type: 'UPDATE_NEURODIVERSE_PREF'; payload: Partial<NeurodiversePreferences> }
  | { type: 'UPDATE_RESONANCE'; payload: { intensity: number; tone?: EmotionalTheme } }
  | { type: 'START_TRANSITION' }
  | { type: 'END_TRANSITION' }
  | { type: 'RESET_TO_DEFAULTS' }
  | { type: 'LOAD_PREFERENCES'; payload: Partial<ThemeState> };

// Theme context type
interface ThemeContextType {
  state: ThemeState;
  dispatch: React.Dispatch<ThemeAction>;
  // Actions
  toggleMode: () => void;
  setEmotionalTone: (tone: EmotionalTheme) => void;
  updateNeurodiversePref: (prefs: Partial<NeurodiversePreferences>) => void;
  // Utilities
  isHighCognitiveLoad: boolean;
  shouldReduceMotion: boolean;
  getResonanceClass: () => string;
}

// Initial state
const initialState: ThemeState = {
  mode: 'auto',
  emotionalTone: 'calm',
  neurodiverse: {
    dyslexiaMode: false,
    reducedMotion: false,
    highContrast: false,
    cognitiveLoadReduction: 0,
    voiceFirst: true,
    fontSizeScale: 1,
    spacingScale: 1,
  },
  resonanceIntensity: 0.5,
  lastResonanceUpdate: Date.now(),
  isInitialized: false,
  isTransitioning: false,
};

// Theme reducer with emotional resonance handling
function themeReducer(state: ThemeState, action: ThemeAction): ThemeState {
  switch (action.type) {
    case 'SET_MODE':
      return {
        ...state,
        mode: action.payload,
        isTransitioning: true,
      };

    case 'SET_EMOTIONAL_TONE': {
      const now = Date.now();
      // Prevent rapid emotional tone changes (minimum 2 seconds between changes)
      if (now - state.lastResonanceUpdate < 2000 && state.isInitialized) {
        return state;
      }

      return {
        ...state,
        emotionalTone: action.payload,
        lastResonanceUpdate: now,
        isTransitioning: true,
      };
    }

    case 'UPDATE_NEURODIVERSE_PREF':
      return {
        ...state,
        neurodiverse: {
          ...state.neurodiverse,
          ...action.payload,
        },
      };

    case 'UPDATE_RESONANCE': {
      const newIntensity = clamp(action.payload.intensity, 0, 1);
      const newTone = action.payload.tone || state.emotionalTone;

      return {
        ...state,
        emotionalTone: newTone,
        resonanceIntensity: newIntensity,
        lastResonanceUpdate: Date.now(),
        isTransitioning: newTone !== state.emotionalTone,
      };
    }

    case 'START_TRANSITION':
      return {
        ...state,
        isTransitioning: true,
      };

    case 'END_TRANSITION':
      return {
        ...state,
        isTransitioning: false,
      };

    case 'RESET_TO_DEFAULTS':
      return {
        ...initialState,
        isInitialized: true,
      };

    case 'LOAD_PREFERENCES':
      return {
        ...state,
        ...action.payload,
        isInitialized: true,
      };

    default:
      return state;
  }
}

// Create context
const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

// Emotional resonance to theme mapping
const RESONANCE_TO_THEME: Record<string, EmotionalTheme> = {
  calmness: 'calm',
  anxiety: 'anxious',
  excitement: 'excited',
  overwhelm: 'overwhelmed',
  fatigue: 'fatigued',
};

// Theme provider props
interface ThemeProviderProps {
  children: React.ReactNode;
  initialPreferences?: Partial<ThemeState>;
}

/**
 * ThemeProvider - Emotionally aware theme management for HolidayGo2.com
 */
export function ThemeProvider({ children, initialPreferences }: ThemeProviderProps) {
  const [state, dispatch] = useReducer(themeReducer, {
    ...initialState,
    ...initialPreferences,
  });

  // Hooks for emotional and cognitive integration
  const { emotionalState } = useEmotionalResonance();
  const { currentLoad, isHighLoad } = useCognitiveLoad();

  // Load preferences from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem('holidaygo2-theme-preferences');
      if (saved) {
        const preferences = JSON.parse(saved) as Partial<ThemeState>;
        dispatch({ type: 'LOAD_PREFERENCES', payload: preferences });
      } else {
        dispatch({ type: 'LOAD_PREFERENCES', payload: {} });
      }
    } catch (error) {
      console.warn('[ThemeContext] Failed to load preferences:', error);
      dispatch({ type: 'LOAD_PREFERENCES', payload: {} });
    }
  }, []);

  // Save preferences to localStorage when they change
  useEffect(() => {
    if (!state.isInitialized) return;

    try {
      const { isTransitioning, ...preferences } = state;
      localStorage.setItem('holidaygo2-theme-preferences', JSON.stringify(preferences));
    } catch (error) {
      console.warn('[ThemeContext] Failed to save preferences:', error);
    }
  }, [state]);

  // Integrate with emotional resonance system
  useEffect(() => {
    if (!state.isInitialized) return;
    if (!emotionalState) return;

    // Some implementations of useEmotionalResonance may return a string like 'calm'
    if (typeof emotionalState === 'string') return;
    if (typeof emotionalState !== 'object') return;

    // Loosen the typing here so TS stops collapsing this to 'never'
    const stateWithDimensions = emotionalState as {
      dimensions?: Record<string, number>;
    };

    if (!stateWithDimensions.dimensions) return;

    const entries = Object.entries(
      stateWithDimensions.dimensions
    ) as [string, number][];

    const dominant = entries.reduce<{ dimension: string; value: number }>(
      (max, [dimension, value]) =>
        value > max.value ? { dimension, value } : max,
      { dimension: 'calmness', value: 0 }
    );

    const newTone = RESONANCE_TO_THEME[dominant.dimension] || 'calm';
    const intensity = dominant.value;

    // Only update if there's a significant change
    if (
      newTone !== state.emotionalTone ||
      Math.abs(intensity - state.resonanceIntensity) > 0.1
    ) {
      dispatch({
        type: 'UPDATE_RESONANCE',
        payload: {
          tone: newTone,
          intensity,
        },
      });
    }
  }, [emotionalState, state.emotionalTone, state.resonanceIntensity, state.isInitialized]);

  // Adjust neurodiverse preferences based on cognitive load
  useEffect(() => {
    if (!state.isInitialized) return;

    const load = currentLoad || 0;
    const shouldReduceMotion = load > 0.7 || state.neurodiverse.reducedMotion;
    const targetReduction = clamp(load * 0.8, 0, 0.6);

    if (
      shouldReduceMotion !== state.neurodiverse.reducedMotion ||
      Math.abs(targetReduction - state.neurodiverse.cognitiveLoadReduction) > 0.1
    ) {
      dispatch({
        type: 'UPDATE_NEURODIVERSE_PREF',
        payload: {
          reducedMotion: shouldReduceMotion,
          cognitiveLoadReduction: targetReduction,
        },
      });
    }
  }, [currentLoad, state.neurodiverse, state.isInitialized]);

  // Handle transition end
  useEffect(() => {
    if (!state.isTransitioning) return;

    const timer = setTimeout(() => {
      dispatch({ type: 'END_TRANSITION' });
    }, 300); // Match CSS transition duration

    return () => clearTimeout(timer);
  }, [state.isTransitioning]);

  // Action: Toggle between light/dark/auto modes
  const toggleMode = useCallback(() => {
    const modes: ('light' | 'dark' | 'auto')[] = ['light', 'dark', 'auto'];
    const currentIndex = modes.indexOf(state.mode);
    const nextIndex = (currentIndex + 1) % modes.length;
    dispatch({ type: 'SET_MODE', payload: modes[nextIndex] });
  }, [state.mode]);

  // Action: Set emotional tone directly
  const setEmotionalTone = useCallback((tone: EmotionalTheme) => {
    dispatch({ type: 'SET_EMOTIONAL_TONE', payload: tone });
  }, []);

  // Action: Update neurodiverse preferences
  const updateNeurodiversePref = useCallback(
    (prefs: Partial<NeurodiversePreferences>) => {
      dispatch({ type: 'UPDATE_NEURODIVERSE_PREF', payload: prefs });
    },
    []
  );

  // Utility: Check if we're in high cognitive load state
  const isHighCognitiveLoad = useMemo(() => {
    return isHighLoad || state.neurodiverse.cognitiveLoadReduction > 0.5;
  }, [isHighLoad, state.neurodiverse.cognitiveLoadReduction]);

  // Utility: Determine if motion should be reduced
  const shouldReduceMotion = useMemo(() => {
    return state.neurodiverse.reducedMotion || isHighCognitiveLoad;
  }, [state.neurodiverse.reducedMotion, isHighCognitiveLoad]);

  // Utility: Get CSS class for current resonance state
  const getResonanceClass = useCallback(() => {
    const base = `theme-${state.emotionalTone}`;
    const intensity = `resonance-${Math.floor(state.resonanceIntensity * 5)}`;
    const mode = `mode-${state.mode}`;
    const transition = state.isTransitioning ? 'transitioning' : '';

    return [base, intensity, mode, transition].filter(Boolean).join(' ');
  }, [
    state.emotionalTone,
    state.resonanceIntensity,
    state.mode,
    state.isTransitioning,
  ]);

  // Context value
  const contextValue: ThemeContextType = useMemo(
    () => ({
      state,
      dispatch,
      toggleMode,
      setEmotionalTone,
      updateNeurodiversePref,
      isHighCognitiveLoad,
      shouldReduceMotion,
      getResonanceClass,
    }),
    [
      state,
      dispatch,
      toggleMode,
      setEmotionalTone,
      updateNeurodiversePref,
      isHighCognitiveLoad,
      shouldReduceMotion,
      getResonanceClass,
    ]
  );

  // Apply theme to document root
  useEffect(() => {
    if (!state.isInitialized) return;

    const root = document.documentElement;
    const resonanceClass = getResonanceClass();

    // Remove previous theme classes
    root.className = root.className
      .replace(/(theme-\w+|resonance-\d+|mode-\w+|transitioning)/g, '')
      .trim();

    // Add new theme classes
    root.classList.add(...resonanceClass.split(' '));

    // Set CSS custom properties
    root.style.setProperty(
      '--neuro-font-scale',
      state.neurodiverse.fontSizeScale.toString()
    );
    root.style.setProperty(
      '--neuro-spacing-scale',
      state.neurodiverse.spacingScale.toString()
    );
    root.style.setProperty(
      '--cognitive-reduction',
      state.neurodiverse.cognitiveLoadReduction.toString()
    );

    // Set reduced motion preference
    if (shouldReduceMotion) {
      root.style.setProperty('--reduced-motion', 'reduce');
    } else {
      root.style.removeProperty('--reduced-motion');
    }

    // Set dyslexia mode
    if (state.neurodiverse.dyslexiaMode) {
      root.classList.add('dyslexia-mode');
    } else {
      root.classList.remove('dyslexia-mode');
    }

    // Set high contrast
    if (state.neurodiverse.highContrast) {
      root.classList.add('high-contrast');
    } else {
      root.classList.remove('high-contrast');
    }
  }, [state, getResonanceClass, shouldReduceMotion]);

  return (
    <ThemeContext.Provider value={contextValue}>
      {children}
    </ThemeContext.Provider>
  );
}

/**
 * Hook to use the theme context
 * @throws Error if used outside ThemeProvider
 */
export function useTheme(): ThemeContextType {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}

/**
 * Hook to get current emotional tone
 */
export function useEmotionalTone(): EmotionalTheme {
  const { state } = useTheme();
  return state.emotionalTone;
}

/**
 * Hook to get neurodiverse preferences
 */
export function useNeurodiversePrefs(): NeurodiversePreferences {
  const { state } = useTheme();
  return state.neurodiverse;
}

/**
 * Hook to check if motion should be reduced
 */
export function useReducedMotion(): boolean {
  const { shouldReduceMotion } = useTheme();
  return shouldReduceMotion;
}

export default function AutoStubComponent() {
  return null;
}
