import { useState, useEffect, useCallback, useRef } from 'react';
import { useTheme } from '@/context/ThemeContext';
import { useSoulprint } from '@/context/SoulprintContext';
import { storeAccessibilityPreference } from '@/services/accessibility/accessibilityService';
import { applyDyslexiaStyles, removeDyslexiaStyles } from '@/styles/dyslexiaFont';

// Minimal local cognitive profile shape – only what we actually use here
interface CognitiveProfileLike {
  sensorySensitivity?: number;
  attentionSpan?: number;
  processingSpeed?: number;
  memoryRecall?: number;
}

/**
 * Custom hook for managing dyslexia-friendly font settings
 *
 * Features:
 * - Toggles dyslexia-friendly OpenDyslexic font
 * - Persists settings to localStorage
 * - Syncs with user's cognitive profile
 * - Applies accessibility styles to document
 * - Auto-enables based on cognitive profile
 * - Emotionally aware activation/deactivation (via exported helpers)
 *
 * @returns {Object} Hook API
 */
const useDyslexiaFont = () => {
  const { state: themeState, updateNeurodiversePref } = useTheme();
  const soulprintContext = useSoulprint();

  const [isEnabled, setIsEnabled] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const transitionTimer = useRef<NodeJS.Timeout | null>(null);
  const initialRender = useRef(true);

  // Helper to safely get cognitiveProfile from soulprint state
  const getCognitiveProfile = (): CognitiveProfileLike | null => {
    const cp = (soulprintContext?.state as any)?.cognitiveMetrics?.cognitiveProfile ??
               (soulprintContext?.state as any)?.cognitiveProfile;
    if (!cp) return null;
    return cp as CognitiveProfileLike;
  };

  /**
   * Cognitive-based recommendation algorithm
   *
   * @param {CognitiveProfileLike} profile User's cognitive profile
   * @returns {boolean} Whether dyslexia font is recommended
   */
  const recommendDyslexiaFont = useCallback((profile: CognitiveProfileLike): boolean => {
    const sensorySensitivity = profile.sensorySensitivity ?? 1;
    const attentionSpan = profile.attentionSpan ?? 1;
    const processingSpeed = profile.processingSpeed ?? 1;
    const memoryRecall = profile.memoryRecall ?? 1;

    // Primary indicators
    const hasDyslexiaIndicator = sensorySensitivity < 0.65;
    const hasReadingDifficulty = attentionSpan < 0.7 && processingSpeed < 0.8;

    // Secondary indicators
    const highVisualStress = sensorySensitivity < 0.6;
    const patternRecognitionWeakness = memoryRecall < 0.75;

    return (
      hasDyslexiaIndicator ||
      hasReadingDifficulty ||
      (highVisualStress && patternRecognitionWeakness)
    );
  }, []);

  // Initialize from theme context and localStorage
  useEffect(() => {
    const loadSetting = () => {
      try {
        // First check theme context (neurodiverse.dyslexiaMode drives CSS in ThemeContext)
        const themeDyslexiaMode = themeState.neurodiverse?.dyslexiaMode;
        if (themeDyslexiaMode) {
          setIsEnabled(true);
          return;
        }

        // Fallback to localStorage
        if (typeof window !== 'undefined') {
          const savedSetting = window.localStorage.getItem('dyslexiaFontEnabled');
          if (savedSetting === 'true') {
            setIsEnabled(true);
            // Sync to theme context
            updateNeurodiversePref({ dyslexiaMode: true });
            return;
          }
        }

        // If neither theme nor localStorage specify, we can optionally use cognitive profile
        const cp = getCognitiveProfile();
        if (cp) {
          const shouldEnable = recommendDyslexiaFont(cp);
          if (shouldEnable) {
            setIsEnabled(true);
            updateNeurodiversePref({ dyslexiaMode: true });
          }
        }
      } catch (error) {
        console.error('Failed to load dyslexia font setting:', error);
        AgentActions.triggerCaptainFailsafe('FONT_LOAD_FAILURE');
      }
    };

    loadSetting();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Apply cognitive profile recommendations reactively
  useEffect(() => {
    const cp = getCognitiveProfile();
    if (!initialRender.current && cp) {
      const shouldEnable = recommendDyslexiaFont(cp);

      if (shouldEnable && !isEnabled) {
        toggleFont(true);
      } else if (!shouldEnable && isEnabled) {
        toggleFont(false);
      }
    }

    initialRender.current = false;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [soulprintContext?.state, recommendDyslexiaFont, isEnabled]);

  // Apply/remove styles when enabled state changes
  useEffect(() => {
    if (isEnabled) {
      applyDyslexiaStyles();
    } else {
      removeDyslexiaStyles();
    }

    // Store preference
    if (!initialRender.current) {
      try {
        storeAccessibilityPreference('dyslexiaFont', isEnabled);
        if (typeof window !== 'undefined') {
          window.localStorage.setItem('dyslexiaFontEnabled', String(isEnabled));
        }
      } catch (error) {
        console.warn('Failed to persist dyslexia font setting:', error);
      }
    }

    // Smooth transition handling
    setIsTransitioning(true);
    if (transitionTimer.current) {
      clearTimeout(transitionTimer.current);
    }

    transitionTimer.current = setTimeout(() => {
      setIsTransitioning(false);
    }, 300);

    return () => {
      if (transitionTimer.current) {
        clearTimeout(transitionTimer.current);
      }
    };
  }, [isEnabled]);

  /**
   * Toggle dyslexia font with smooth transition
   *
   * @param {boolean} [newState] Optional specific state to set
   */
  const toggleFont = useCallback(
    (newState?: boolean) => {
      const nextState = newState !== undefined ? newState : !isEnabled;

      // Prevent rapid toggling during transition
      if (!isTransitioning) {
        setIsEnabled(nextState);

        // Sync to theme context
        updateNeurodiversePref({ dyslexiaMode: nextState });

        // Record accessibility interaction if Soulprint supports it
        try {
          const recordInteraction = (soulprintContext as any)?.recordInteraction;
          if (typeof recordInteraction === 'function') {
            recordInteraction({
              type: 'accessibility_toggle',
              timestamp: Date.now(),
              metadata: {
                feature: 'dyslexia_font',
                enabled: nextState,
              },
            });
          }
        } catch (e) {
          console.warn('Failed to record dyslexia font interaction in soulprint:', e);
        }
      }
    },
    [isEnabled, isTransitioning, updateNeurodiversePref, soulprintContext]
  );

  const cpForFlag = getCognitiveProfile();
  const isRecommended =
    !!cpForFlag && recommendDyslexiaFont(cpForFlag) === true;

  return {
    isEnabled,
    isTransitioning,
    toggleFont,
    recommendDyslexiaFont,
    isRecommended,
  };
};

export default useDyslexiaFont;

// Captain F@il-Safe integration
export namespace AgentActions {
  export const triggerCaptainFailsafe = (errorCode: string) => {
    console.warn(`[Captain F@il-Safe] Font intervention: ${errorCode}`);
    // Fallback to safe state – enable dyslexia font on the document root
    if (typeof document !== 'undefined') {
      document.documentElement.classList.add('dyslexia-font');
    }
    if (typeof window !== 'undefined') {
      window.localStorage.setItem('dyslexiaFontEnabled', 'true');
    }
    return true;
  };
}

// He@l Agent integration
export function handleFontChangeDistress(
  currentState: boolean,
  newState: boolean,
  emotionalState: any
): boolean {
  // Prevent rapid toggling that might indicate distress
  if (
    emotionalState?.arousal > 0.8 &&
    emotionalState?.valence < -0.5
  ) {
    console.warn('[He@l] Blocked font change during distress');
    return currentState; // Maintain current state
  }
  return newState;
}
