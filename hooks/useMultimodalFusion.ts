// hooks/useMultimodalFusion.ts
'use client';

import {
  useState,
  useEffect,
  useRef,
  useCallback,
} from 'react';

import { useSession } from '@/context/SessionContext';
import { useEmotionalResonanceContext } from '@/context/EmotionalResonanceContext';
import { useVoiceContext } from '@/context/VoiceContext';
import { fuseModalities } from '@/lib/emotional';

// ⛔ REPLACED neurodiverseTime — we define our own
function computeNeurodiverseDelay(
  resonance: number,
  minDelay = 300,
  maxDelay = 1200
): number {
  const r = Math.min(Math.max(resonance ?? 0.5, 0), 1);
  const inverted = 1 - r;
  return Math.round(minDelay + (maxDelay - minDelay) * inverted);
}

// Local mirrors
export interface ModalityInput {
  modality: 'voice' | 'text';
  content: string;
  confidence: number;
  timestamp: number;
}

export interface FusedInput {
  content: string;
  confident: boolean;
  primaryModality: 'voice' | 'text' | 'mixed';
  meta?: Record<string, any>;
}

function normalizeError(err: unknown): { userMessage: string; code?: string } {
  let userMessage = 'We had trouble combining your voice and text just now.';
  let code: string | undefined;

  if (err && typeof err === 'object') {
    const anyErr = err as any;

    if (typeof anyErr.userMessage === 'string') {
      userMessage = anyErr.userMessage;
    } else if (typeof anyErr.message === 'string') {
      userMessage = anyErr.message;
    }

    if (typeof anyErr.code === 'string') {
      code = anyErr.code;
    } else if (typeof anyErr.name === 'string') {
      code = anyErr.name;
    }
  }

  return { userMessage, code };
}

const FUSION_THRESHOLD = 0.65;
const MAX_FUSION_DELAY = 2500;

export const useMultimodalFusion = () => {
  const rawSession = useSession() as any;
  const soulprint: string = rawSession?.soulprint ?? '';

  // ⬅️ FIXED: use hook, not context object
  const resonanceContext = useEmotionalResonanceContext() as any;

  const currentResonance: number =
    typeof resonanceContext?.currentResonance === 'number'
      ? resonanceContext.currentResonance
      : 0.5;

  const registerHealEvent: (event: string, payload?: any) => void =
    typeof resonanceContext?.registerHealEvent === 'function'
      ? resonanceContext.registerHealEvent
      : () => {};

  // Voice context
  const { voiceInput, isVoiceActive, voiceConfidence } = useVoiceContext();

  const [textInput, setTextInput] = useState('');
  const [fusedResult, setFusedResult] = useState<FusedInput | null>(null);
  const [isFusing, setIsFusing] = useState(false);
  const [fusionError, setFusionError] = useState<string | null>(null);

  const [activeModality, setActiveModality] =
    useState<'voice' | 'text'>('voice');

  const textInputRef = useRef(textInput);
  const fusionTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const lastVoiceInputRef = useRef('');

  useEffect(() => {
    textInputRef.current = textInput;
  }, [textInput]);

  useEffect(() => {
    if (currentResonance < 0.3) {
      setActiveModality('text');
    } else if (currentResonance > 0.7 && isVoiceActive) {
      setActiveModality('voice');
    }
  }, [currentResonance, isVoiceActive]);

  useEffect(() => {
    if (fusionError && currentResonance > 0.75) {
      setFusionError(null);
    }
  }, [fusionError, currentResonance]);

  const performFusion = useCallback(async () => {
    if (fusionTimeoutRef.current) {
      clearTimeout(fusionTimeoutRef.current);
    }

    setIsFusing(true);
    setFusionError(null);

    try {
      if (voiceInput.trim() === '' && textInputRef.current.trim() === '') {
        registerHealEvent('empty_fusion_attempt');
        setIsFusing(false);
        return;
      }

      if (!soulprint) {
        registerHealEvent('fusion_missing_soulprint');
        setIsFusing(false);
        return;
      }

      const voiceWeight = Math.min(1, currentResonance + 0.3);
      const textWeight = 1 - voiceWeight * 0.7;

      const now = Date.now();
      const inputs: ModalityInput[] = [
        {
          modality: 'voice',
          content: voiceInput,
          confidence: voiceConfidence * voiceWeight,
          timestamp: now,
        },
        {
          modality: 'text',
          content: textInputRef.current,
          confidence: textWeight,
          timestamp: now,
        },
      ];

      const debounceTime = computeNeurodiverseDelay(
        currentResonance,
        300,
        1200
      );
      await new Promise(resolve => setTimeout(resolve, debounceTime));

      const result = await fuseModalities({
        soulprint,
        resonance: currentResonance,
        inputs,
        minConfidence: FUSION_THRESHOLD,
      });

      if (!result.confident) {
        registerHealEvent('low_confidence_fusion', {
          voiceConf: voiceConfidence,
          resonance: currentResonance,
        });
      }

      setFusedResult(result);
      lastVoiceInputRef.current = voiceInput;
    } catch (err: unknown) {
      const handledError = normalizeError(err);
      setFusionError(handledError.userMessage);
      registerHealEvent('fusion_failure', { errorCode: handledError.code });
    } finally {
      setIsFusing(false);
    }
  }, [
    soulprint,
    voiceInput,
    voiceConfidence,
    currentResonance,
    registerHealEvent,
  ]);

  useEffect(() => {
    if (currentResonance < 0.15) return;

    const fusionDelay = computeNeurodiverseDelay(
      currentResonance,
      500,
      MAX_FUSION_DELAY,
    );

    if (fusionTimeoutRef.current) {
      clearTimeout(fusionTimeoutRef.current);
    }

    fusionTimeoutRef.current = setTimeout(() => {
      const hasNewVoice = voiceInput !== lastVoiceInputRef.current;
      const hasText =
        textInputRef.current.trim().length > 0 &&
        activeModality === 'text';

      if (hasNewVoice || hasText) {
        void performFusion();
      }
    }, fusionDelay);

    return () => {
      if (fusionTimeoutRef.current) {
        clearTimeout(fusionTimeoutRef.current);
      }
    };
  }, [
    voiceInput,
    textInput,
    activeModality,
    currentResonance,
    performFusion,
  ]);

  const triggerFusion = useCallback(() => {
    if (fusionTimeoutRef.current) {
      clearTimeout(fusionTimeoutRef.current);
    }
    void performFusion();
  }, [performFusion]);

  const resetFusion = useCallback(() => {
    if (fusionTimeoutRef.current) {
      clearTimeout(fusionTimeoutRef.current);
    }
    setFusedResult(null);
    setFusionError(null);
    setTextInput('');
    lastVoiceInputRef.current = '';
  }, []);

  return {
    fusedInput: fusedResult,
    isFusing,
    fusionError,
    textInput,
    setTextInput,
    activeModality,
    setActiveModality,
    triggerFusion,
    resetFusion,
    resonanceState: currentResonance,
  };
};
