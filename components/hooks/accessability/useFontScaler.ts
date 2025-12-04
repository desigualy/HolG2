import { useState, useEffect, useCallback, useRef } from 'react';
import { useTheme } from '@/context/ThemeContext';
import { useSoulprint } from '@/context/SoulprintContext';
import { storeAccessibilityPreference } from '@/services/accessibility/accessibilityService';
import { applyFontScaling, removeFontScaling } from '@/styles/fontScaling';
import { useEmotionalResonanceContext } from '@/context/EmotionalResonanceContext';

// Minimal local cognitive profile shape (we only use these fields here)
interface CognitiveProfileLike {
  sensorySensitivity: number;
  attentionSpan: number;
  processingSpeed: number;
}

// Constants
const MIN_SCALE = 0.8;
const MAX_SCALE = 2.0;
const DEFAULT_SCALE = 1.0;
const SCALE_STEP = 0.1;
const TRANSITION_DURATION = 300; // ms
const COGNITIVE_SCALE_THRESHOLD = 0.7;

/**
 * Custom hook for managing font scaling accessibility feature
 *
 * Features:
 * - Adjusts font scale with min/max boundaries
 * - Persists settings to localStorage and backend
 * - Smooth CSS transitions
 * - Cognitive profile-based auto-scaling
 * - Emotional state awareness
 * - Keyboard shortcut support
 * - Scaling constraints for readability
 *
 * @returns {Object} Hook API
 */
const useFontScaler = () => {
  const { state: themeState } = useTheme();
  const soulprintContext = useSoulprint();
  const emotionalContext = useEmotionalResonanceContext();
  const emotionalState = (emotionalContext as any)?.emotionalState ?? null;

  const [scale, setScale] = useState(DEFAULT_SCALE);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const transitionTimer = useRef<NodeJS.Timeout | null>(null);
  const lastManualAdjustment = useRef<number>(Date.now());
  const initialRender = useRef(true);

  // Helper to safely get cognitiveProfile
  const getCognitiveProfile = (): CognitiveProfileLike | null => {
    const cp = (soulprintContext?.state as any)?.cognitiveProfile;
    if (!cp) return null;
    return cp as CognitiveProfileLike;
  };

  // Initialize from theme context and localStorage
  useEffect(() => {
    const loadSetting = () => {
      try {
        const themeFontSize = (themeState as any)?.fontSize;

        // Check if theme has font scaling
        if (themeFontSize && themeFontSize !== 16) {
          const themeScale = themeFontSize / 16;
          setScale(themeScale);
          return;
        }

        // Check localStorage
        if (typeof window !== 'undefined') {
          const savedScale = window.localStorage.getItem('fontScale');
          if (savedScale) {
            const parsed = parseFloat(savedScale);
            if (!isNaN(parsed)) {
              setScale(Math.max(MIN_SCALE, Math.min(MAX_SCALE, parsed)));
              return;
            }
          }
        }

        // Apply cognitive recommendation on first load
        const cognitiveProfile = getCognitiveProfile();
        if (cognitiveProfile) {
          const recommended = recommendFontScale(cognitiveProfile);
          if (recommended !== DEFAULT_SCALE) {
            setScale(recommended);
          }
        }
      } catch (error) {
        console.error('Failed to load font scale setting:', error);
        AgentActions.triggerCaptainFailsafe('FONT_SCALE_LOAD_FAILURE');
      }
    };

    loadSetting();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Apply scaling when value changes
  useEffect(() => {
    if (initialRender.current) {
      initialRender.current = false;
      return;
    }

    // Apply scaling to document
    applyFontScaling(scale, TRANSITION_DURATION);

    // Store preference
    storeAccessibilityPreference('fontScale', scale);
    if (typeof window !== 'undefined') {
      window.localStorage.setItem('fontScale', scale.toString());
    }

    // Record accessibility interaction if manual
    if (Date.now() - lastManualAdjustment.current < 1000) {
      try {
        const recordInteraction = (soulprintContext as any)?.recordInteraction;
        if (typeof recordInteraction === 'function') {
          recordInteraction({
            type: 'accessibility_adjustment',
            timestamp: Date.now(),
            metadata: {
              feature: 'font_scaling',
              value: scale,
            },
          });
        }
      } catch (e) {
        console.warn('Failed to record font scaling interaction:', e);
      }
    }

    // Handle transition state
    setIsTransitioning(true);
    if (transitionTimer.current) {
      clearTimeout(transitionTimer.current);
    }

    transitionTimer.current = setTimeout(() => {
      setIsTransitioning(false);
    }, TRANSITION_DURATION + 50);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scale]);

  // Cognitive-based scaling algorithm
  const recommendFontScale = useCallback((profile: CognitiveProfileLike): number => {
    // Base scaling on visual sensitivity and attention span
    const visualFactor = 1 + (1 - profile.sensorySensitivity) * 0.5;
    const attentionFactor = 1 + (1 - profile.attentionSpan) * 0.3;

    // Average factors with cognitive weight
    let recommended = visualFactor * 0.7 + attentionFactor * 0.3;

    // Adjust for processing speed
    if (profile.processingSpeed < COGNITIVE_SCALE_THRESHOLD) {
      recommended += 0.2;
    }

    // Clamp within boundaries
    return Math.max(MIN_SCALE, Math.min(MAX_SCALE, recommended));
  }, []);

  // Apply cognitive profile recommendations reactively
  useEffect(() => {
    const cognitiveProfile = getCognitiveProfile();
    if (!initialRender.current && cognitiveProfile) {
      const recommended = recommendFontScale(cognitiveProfile);

      // Only auto-adjust if significantly different and no recent manual change
      const diff = Math.abs(recommended - scale);
      const manualAdjustThreshold = 60 * 1000; // 1 minute
      const recentManualChange =
        Date.now() - lastManualAdjustment.current < manualAdjustThreshold;

      if (diff > SCALE_STEP * 1.5 && !recentManualChange) {
        setScale(recommended);
      }
    }
  }, [recommendFontScale, scale, soulprintContext]);

  /**
   * Increase font scale within boundaries
   */
  const increaseFont = useCallback(() => {
    lastManualAdjustment.current = Date.now();
    setScale(prev => {
      const target = Math.min(MAX_SCALE, prev + SCALE_STEP);
      return handleEmotionalScaleAdjustment(prev, target, emotionalState);
    });
  }, [emotionalState]);

  /**
   * Decrease font scale within boundaries
   */
  const decreaseFont = useCallback(() => {
    lastManualAdjustment.current = Date.now();
    setScale(prev => {
      const target = Math.max(MIN_SCALE, prev - SCALE_STEP);
      return handleEmotionalScaleAdjustment(prev, target, emotionalState);
    });
  }, [emotionalState]);

  /**
   * Reset font scale to default
   */
  const resetFont = useCallback(() => {
    lastManualAdjustment.current = Date.now();
    setScale(DEFAULT_SCALE);
  }, []);

  // Register keyboard shortcuts – MUST come after callbacks are defined
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ctrl++ or Ctrl+= to increase, or ] for quick bump
      if ((e.ctrlKey && (e.key === '+' || e.key === '=')) || e.key === ']') {
        e.preventDefault();
        increaseFont();
      }
      // Ctrl+- to decrease, or [ for quick drop
      else if ((e.ctrlKey && e.key === '-') || e.key === '[') {
        e.preventDefault();
        decreaseFont();
      }
      // Ctrl+0 to reset
      else if (e.ctrlKey && e.key === '0') {
        e.preventDefault();
        resetFont();
      }
    };

    if (typeof window !== 'undefined') {
      window.addEventListener('keydown', handleKeyDown);
      return () => window.removeEventListener('keydown', handleKeyDown);
    }
  }, [increaseFont, decreaseFont, resetFont]);

  const cognitiveProfileForFlag = getCognitiveProfile();
  const isRecommended =
    !!cognitiveProfileForFlag &&
    recommendFontScale(cognitiveProfileForFlag) !== DEFAULT_SCALE;

  return {
    scale,
    isTransitioning,
    increaseFont,
    decreaseFont,
    resetFont,
    setFontScale: setScale,
    recommendFontScale,
    isRecommended,
  };
};

export default useFontScaler;

/**
 * Adjusts scaling based on emotional state
 */
const handleEmotionalScaleAdjustment = (
  current: number,
  target: number,
  emotionalState: any
): number => {
  // Prevent large jumps during distress
  if (emotionalState?.arousal > 0.8 && Math.abs(target - current) > SCALE_STEP * 2) {
    return current + (target > current ? SCALE_STEP : -SCALE_STEP);
  }
  return target;
};

// Captain F@il-Safe integration
export namespace AgentActions {
  export const triggerCaptainFailsafe = (errorCode: string) => {
    console.warn(`[Captain F@il-Safe] Font scaling intervention: ${errorCode}`);
    // Apply safe defaults
    applyFontScaling(DEFAULT_SCALE, 0);
    if (typeof window !== 'undefined') {
      window.localStorage.setItem('fontScale', DEFAULT_SCALE.toString());
    }
    return true;
  };
}

// He@l Agent integration
export function detectScalingDistress(
  current: number,
  target: number,
  emotionalState: any
): boolean {
  // Detect rapid scaling changes that might indicate distress
  const largeJump = Math.abs(target - current) > SCALE_STEP * 3;
  const emotionalDistress =
    emotionalState?.arousal > 0.7 && emotionalState?.valence < -0.4;

  return largeJump && emotionalDistress;
}
