// hooks/emotional/useEmotionalState.ts
'use client';

import { useState, useEffect, useCallback } from 'react';

import {
  createSnapshot,
  aggregateSignals,
  type EmotionalSignal,
  type EmotionalSnapshot,
} from '@/lib/emotional/emotionalStateDetector';

import { useVoiceProcessing } from '@/hooks/voice/useVoiceProcessing';
import { useInteractionTracker } from './useInteractionTracker';

//
//  INTERNAL TYPES – local to this hook
//
export interface EmotionalInput {
  text?: string;
  voice?: any;
  interactionPattern?: any;
}

export interface EmotionDetectionResult {
  snapshot: EmotionalSnapshot;
  confidence: number;
  resonanceImpact: number;
  triggers: string[];
  recommendedActions: string[];
  timestamp: Date;
}

//
//  SMALL HELPERS
//
function clamp01(value: number): number {
  if (Number.isNaN(value)) return 0;
  if (value < 0) return 0;
  if (value > 1) return 1;
  return value;
}

// rough intensity estimator from plain text
function estimateTextIntensity(text: string): number {
  if (!text) return 0.2;

  const lengthFactor = Math.min(text.length / 240, 1); // long text -> stronger signal
  const exclamations = (text.match(/!/g) || []).length;
  const capsBlocks = (text.match(/[A-Z]{4,}/g) || []).length;

  const punctuationFactor = Math.min((exclamations + capsBlocks) / 10, 1);
  return clamp01(0.2 + 0.5 * lengthFactor + 0.3 * punctuationFactor);
}

// rough intensity from voice analysis blob (whatever the voice hook gives us)
function estimateVoiceIntensity(voice: any): number {
  if (!voice || typeof voice !== 'object') return 0.3;

  const energy = typeof voice.energy === 'number' ? voice.energy : 0.5;
  const pitchVar = typeof voice.pitchVariance === 'number' ? voice.pitchVariance : 0.5;
  const pace = typeof voice.speechRate === 'number' ? voice.speechRate : 0.5;

  const raw = (energy + pitchVar + pace) / 3;
  return clamp01(raw);
}

// rough intensity from interaction pattern (clicks, nav churn, etc.)
function estimateInteractionIntensity(pattern: any): number {
  if (!pattern || typeof pattern !== 'object') return 0.2;

  const navCount = typeof pattern.navigations === 'number' ? pattern.navigations : 0;
  const backtracks = typeof pattern.backtracks === 'number' ? pattern.backtracks : 0;
  const rapidInputs = typeof pattern.rapidInputs === 'number' ? pattern.rapidInputs : 0;

  const activityScore = (navCount + backtracks + rapidInputs) / 30;
  return clamp01(0.2 + activityScore);
}

//
//  MAIN HOOK
//
export const useEmotionalState = () => {
  const [currentState, setCurrentState] =
    useState<EmotionDetectionResult | null>(null);

  const [isDetecting, setIsDetecting] = useState(false);

  // Voice system (treated as loose / best-effort)
  const voice = useVoiceProcessing() as any;
  const speechAnalysis = voice?.speechAnalysis;
  const isRecording = !!voice?.isRecording;

  // Interaction metrics
  const interactionMetrics = useInteractionTracker();

  //
  // INTERNAL DETECTOR – builds EmotionalSignal[] then uses aggregateSignals/createSnapshot
  //
  const detectFromInput = useCallback(
    async (input: EmotionalInput): Promise<EmotionDetectionResult | null> => {
      setIsDetecting(true);

      try {
        const signals: EmotionalSignal[] = [];

        // TEXT SIGNAL
        if (input.text && input.text.trim().length > 0) {
          const intensity = estimateTextIntensity(input.text);
          const tags: string[] = [];

          const lower = input.text.toLowerCase();
          if (lower.includes('tired') || lower.includes('exhausted')) {
            tags.push('tired', 'fatigued');
          }
          if (lower.includes('anxious') || lower.includes('stressed')) {
            tags.push('anxious', 'stressed');
          }
          if (lower.includes('excited') || lower.includes('buzzing')) {
            tags.push('excited');
          }

          const signal: EmotionalSignal = {
            intensity,
            arousal: intensity, // arousal roughly follows intensity for text
            tags: tags.length > 0 ? tags : undefined,
          };

          signals.push(signal);
        }

        // VOICE SIGNAL
        if (input.voice) {
          const intensity = estimateVoiceIntensity(input.voice);

          const signal: EmotionalSignal = {
            intensity,
            arousal: intensity,
          };

          signals.push(signal);
        }

        // INTERACTION SIGNAL
        if (input.interactionPattern) {
          const intensity = estimateInteractionIntensity(input.interactionPattern);

          const signal: EmotionalSignal = {
            intensity,
            arousal: intensity,
          };

          signals.push(signal);
        }

        if (signals.length === 0) {
          return null;
        }

        // Derive snapshot
        let snapshot: EmotionalSnapshot;

        if (signals.length === 1) {
          // simplest case: single signal -> single snapshot
          snapshot = createSnapshot(signals[0]);
        } else {
          // multi-signal aggregation; fall back to first if aggregate returns undefined
          const aggregated = aggregateSignals(signals);
          snapshot = aggregated ?? createSnapshot(signals[0]);
        }

        // Confidence & resonanceImpact heuristics based on snapshot fields
        const baseConfidence = 0.6 + clamp01(snapshot.intensity) * 0.3;

        let resonanceImpact = 0.1;
        switch (snapshot.resonance) {
          case 'stressed':
          case 'overwhelmed':
            resonanceImpact = 0.5;
            break;
          case 'engaged':
            resonanceImpact = 0.3;
            break;
          case 'calm':
          default:
            resonanceImpact = 0.1;
            break;
        }

        const result: EmotionDetectionResult = {
          snapshot,
          confidence: baseConfidence,
          resonanceImpact,
          triggers: [], // reserved for future pattern tagging
          recommendedActions: [],
          timestamp: new Date(),
        };

        setCurrentState(result);
        return result;
      } catch (err) {
        console.error('Emotion detection failed:', err);
        return null;
      } finally {
        setIsDetecting(false);
      }
    },
    [],
  );

  //
  // AUTO-DETECT FROM VOICE WHEN RECORDING STOPS
  //
  useEffect(() => {
    if (speechAnalysis && !isRecording) {
      void detectFromInput({
        voice: speechAnalysis,
        interactionPattern: interactionMetrics,
      });
    }
  }, [speechAnalysis, isRecording, detectFromInput, interactionMetrics]);

  //
  // TEXT-ONLY DETECTION
  //
  const detectFromText = useCallback(
    async (text: string) => {
      return detectFromInput({
        text,
        interactionPattern: interactionMetrics,
      });
    },
    [detectFromInput, interactionMetrics],
  );

  //
  // CALIBRATION – placeholder hook; detector has no calibrate() API
  //
  const calibrateDetector = useCallback(async (_duration?: number) => {
    console.warn(
      'Calibration is not implemented in emotionalStateDetector.ts – returning true for now.',
    );
    return true;
  }, []);

  return {
    currentState,
    isDetecting,
    detectFromInput,
    detectFromText,
    calibrateDetector,
    interactionMetrics,
  };
};

export default useEmotionalState;
