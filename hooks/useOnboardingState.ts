// hooks/useOnboardingState.ts
'use client';

import {
  useState,
  useEffect,
  useCallback,
  useRef,
} from 'react';
import { useSession } from '@/context/SessionContext';
import { useEmotionalResonanceContext } from '@/context/EmotionalResonanceContext';
import { saveOnboardingState, loadOnboardingState } from '@/lib/soulprint';

// Local fallbacks
export interface OnboardingStageConfig {
  id: string;
  threshold: number;
  minDuration: number;
}

export interface OnboardingData {
  [key: string]: any;
}

// neurodiverseTime replacement
function computeNeurodiverseDelay(
  resonance: number,
  minDelay: number,
  maxDelay: number
): number {
  const r = Math.min(Math.max(resonance ?? 0.5, 0), 1);
  const inverted = 1 - r;
  return Math.round(minDelay + (maxDelay - minDelay) * inverted);
}

function normalizeError(err: unknown): { userMessage: string; code?: string } {
  let userMessage = 'Something went wrong while managing onboarding.';
  let code: string | undefined;

  if (err && typeof err === 'object') {
    const anyErr = err as any;
    if (typeof anyErr.userMessage === 'string') userMessage = anyErr.userMessage;
    else if (typeof anyErr.message === 'string') userMessage = anyErr.message;

    if (typeof anyErr.code === 'string') code = anyErr.code;
    else if (typeof anyErr.name === 'string') code = anyErr.name;
  }

  return { userMessage, code };
}

const ONBOARDING_STAGES: OnboardingStageConfig[] = [
  { id: 'welcome', threshold: 0.3, minDuration: 2000 },
  { id: 'preferences', threshold: 0.4, minDuration: 3000 },
  { id: 'travel_style', threshold: 0.5, minDuration: 4000 },
  { id: 'notification_setup', threshold: 0.4, minDuration: 3000 },
  { id: 'completion', threshold: 0.3, minDuration: 2000 },
];

const RESONANCE_CHECK_INTERVAL = 5000;
const MAX_STAGE_ATTEMPTS = 3;

export const useOnboardingState = () => {
  const rawSession = useSession() as any;
  const soulprint: string | undefined = rawSession?.soulprint;

  const resonance = useEmotionalResonanceContext() as any;

  const currentResonance: number =
    typeof resonance?.currentResonance === 'number'
      ? resonance.currentResonance
      : 0.5;

  const registerHealEvent: (event: string, payload?: any) => void =
    typeof resonance?.registerHealEvent === 'function'
      ? resonance.registerHealEvent
      : () => {};

  const [currentStage, setCurrentStage] = useState<number>(0);
  const [onboardingData, setOnboardingData] = useState<OnboardingData>({});
  const [isActive, setIsActive] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [stageError, setStageError] = useState<string | null>(null);
  const [stageAttempts, setStageAttempts] = useState<number>(0);
  const [isCompleting, setIsCompleting] = useState(false);

  const stageTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const resonanceCheckRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const minDurationRef = useRef(0);

  // Load saved onboarding
  useEffect(() => {
    const loadState = async () => {
      if (!soulprint) {
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        const saved = await loadOnboardingState(soulprint);

        if (saved) {
          // ★ CUT-001 FIX → ENSURE NUMBER BEFORE SETSTATE
          const restoredStage =
            typeof saved.currentStage === 'number'
              ? saved.currentStage
              : 0;

          setCurrentStage(restoredStage);
          setOnboardingData(saved.data ?? {});
          setIsActive(!!saved.isActive);

          registerHealEvent('onboarding_restored', {
            stage: restoredStage,
          });
        }
      } catch (error: unknown) {
        const handled = normalizeError(error);
        setStageError(handled.userMessage);
        registerHealEvent('onboarding_restore_failure', {
          errorCode: handled.code,
        });
      } finally {
        setIsLoading(false);
      }
    };

    void loadState();
  }, [soulprint, registerHealEvent]);

  // Save onboarding
  useEffect(() => {
    if (!soulprint || !isActive) return;

    const delay = computeNeurodiverseDelay(currentResonance, 500, 2000);

    const timer = setTimeout(async () => {
      try {
        await saveOnboardingState({
          soulprint,
          currentStage,
          data: onboardingData,
          isActive,
        });
      } catch (error: unknown) {
        const handled = normalizeError(error);
        registerHealEvent('onboarding_save_failure', {
          stage: currentStage,
          errorCode: handled.code,
        });
      }
    }, delay);

    return () => clearTimeout(timer);
  }, [
    soulprint,
    currentStage,
    onboardingData,
    isActive,
    currentResonance,
    registerHealEvent,
  ]);

  // Resonance pause logic
  useEffect(() => {
    if (!isActive) return;

    const cfg = ONBOARDING_STAGES[currentStage];

    if (currentResonance < cfg.threshold) {
      if (!resonanceCheckRef.current) {
        resonanceCheckRef.current = setInterval(() => {
          if (currentResonance >= cfg.threshold) {
            if (resonanceCheckRef.current) {
              clearInterval(resonanceCheckRef.current);
              resonanceCheckRef.current = null;
            }
          }
        }, RESONANCE_CHECK_INTERVAL);
      }

      registerHealEvent('low_resonance_pause', {
        stage: cfg.id,
        required: cfg.threshold,
        current: currentResonance,
      });
    } else if (resonanceCheckRef.current) {
      clearInterval(resonanceCheckRef.current);
      resonanceCheckRef.current = null;
    }

    return () => {
      if (resonanceCheckRef.current) {
        clearInterval(resonanceCheckRef.current);
        resonanceCheckRef.current = null;
      }
    };
  }, [isActive, currentStage, currentResonance, registerHealEvent]);

  // Start onboarding
  const startOnboarding = useCallback(() => {
    setIsActive(true);
    setCurrentStage(0);
    setStageError(null);
    setStageAttempts(0);
    minDurationRef.current = Date.now();

    registerHealEvent('onboarding_started');
  }, [registerHealEvent]);

  // Complete onboarding
  const completeOnboarding = useCallback(async () => {
    if (!soulprint) {
      setStageError('Missing session identity. Please reload.');
      registerHealEvent('onboarding_completion_failed', {
        errorCode: 'NO_SOULPRINT',
      });
      return;
    }

    try {
      setIsCompleting(true);

      await saveOnboardingState({
        soulprint,
        currentStage,
        data: onboardingData,
        isActive: false,
        completedAt: new Date().toISOString(),
      });

      setIsActive(false);
      setStageError(null);

      registerHealEvent('onboarding_completed');

      const cooldown = computeNeurodiverseDelay(currentResonance, 800, 2000);
      await new Promise(res => setTimeout(res, cooldown));
    } catch (error: unknown) {
      const handled = normalizeError(error);
      setStageError(handled.userMessage);
      registerHealEvent('onboarding_completion_failed', {
        errorCode: handled.code,
      });
    } finally {
      setIsCompleting(false);
    }
  }, [
    soulprint,
    currentStage,
    onboardingData,
    currentResonance,
    registerHealEvent,
  ]);

  // Advance stage
  const nextStage = useCallback(async () => {
    if (!isActive) return;

    const cfg = ONBOARDING_STAGES[currentStage];

    if (currentResonance < cfg.threshold) {
      setStageAttempts(prev => prev + 1);

      if (stageAttempts >= MAX_STAGE_ATTEMPTS) {
        setStageError("Let's pause and continue when you're ready");
        registerHealEvent('stage_attempt_limit', {
          stage: cfg.id,
          attempts: stageAttempts,
        });
        return;
      }

      setStageError('Take your time – this step needs a calmer moment');
      registerHealEvent('low_resonance_block', {
        stage: cfg.id,
        required: cfg.threshold,
        current: currentResonance,
      });

      return;
    }

    try {
      const timeSpent = Date.now() - minDurationRef.current;
      const remaining = Math.max(0, cfg.minDuration - timeSpent);

      if (remaining > 0) {
        await new Promise(res => setTimeout(res, remaining));
      }

      if (currentStage < ONBOARDING_STAGES.length - 1) {
        const fromId = ONBOARDING_STAGES[currentStage].id;
        const toId = ONBOARDING_STAGES[currentStage + 1].id;

        setCurrentStage(prev => prev + 1);
        setStageError(null);
        setStageAttempts(0);
        minDurationRef.current = Date.now();

        registerHealEvent('stage_progressed', { from: fromId, to: toId });
      } else {
        await completeOnboarding();
      }
    } catch (error: unknown) {
      const handled = normalizeError(error);
      setStageError(handled.userMessage);
      registerHealEvent('stage_transition_failure', {
        stage: cfg.id,
        errorCode: handled.code,
      });
    }
  }, [
    isActive,
    currentStage,
    currentResonance,
    stageAttempts,
    registerHealEvent,
    completeOnboarding,
  ]);

  // Regression
  const prevStage = useCallback(() => {
    if (currentStage > 0) {
      const fromId = ONBOARDING_STAGES[currentStage].id;
      const toId = ONBOARDING_STAGES[currentStage - 1].id;

      setCurrentStage(prev => prev - 1);
      setStageError(null);
      setStageAttempts(0);
      minDurationRef.current = Date.now();

      registerHealEvent('stage_regressed', { from: fromId, to: toId });
    }
  }, [currentStage, registerHealEvent]);

  const updateOnboardingData = useCallback(
    (data: Partial<OnboardingData>) => {
      setOnboardingData(prev => ({ ...prev, ...data }));
    },
    []
  );

  const pauseOnboarding = useCallback(() => {
    setIsActive(false);
    setStageError(null);

    registerHealEvent('onboarding_paused', {
      stage: ONBOARDING_STAGES[currentStage].id,
    });
  }, [currentStage, registerHealEvent]);

  useEffect(() => {
    minDurationRef.current = Date.now();

    if (stageTimerRef.current) {
      clearTimeout(stageTimerRef.current);
      stageTimerRef.current = null;
    }
  }, [currentStage]);

  const cfg = ONBOARDING_STAGES[currentStage];

  return {
    currentStage: cfg,
    stageIndex: currentStage,
    totalStages: ONBOARDING_STAGES.length,
    onboardingData,
    isActive,
    isLoading,
    stageError,
    isCompleting,
    resonanceBlocked: currentResonance < cfg.threshold,
    startOnboarding,
    nextStage,
    prevStage,
    updateOnboardingData,
    completeOnboarding,
    pauseOnboarding,
    resonanceState: currentResonance,
  };
};
