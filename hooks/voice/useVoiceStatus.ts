'use client';

import { useContext, useMemo } from 'react';
import {
  EmotionalResonanceContext,
  VoiceContext,
  CognitiveLoadContext,
  ThemeContext,
} from '@/context';
import { useDyslexiaFont } from '@/hooks/accessibility';

export interface VoiceStatusSummary {
  statusLabel: 'inactive' | 'listening' | 'processing' | 'ready' | 'error';
  isVoiceActive: boolean;
  isListening: boolean;
  isProcessing: boolean;
  recognitionError: string | null;
  cognitiveLoad: number;
  theme: string;
  isDyslexic: boolean;
}

/**
 * Small hook that mirrors the high-level state used by the VoiceStatus
 * component, but exposes it as a simple data object for other consumers
 * such as the chat MessageInput.
 */
export const useVoiceStatus = (): VoiceStatusSummary => {
  const emotionalCtx = (useContext(EmotionalResonanceContext as any) || {}) as any;
  const voiceCtx = (useContext(VoiceContext as any) || {}) as any;
  const cognitiveCtx = (useContext(CognitiveLoadContext as any) || {}) as any;
  const themeCtx = (useContext(ThemeContext as any) || {}) as any;

  const { dyslexiaFontEnabled } = useDyslexiaFont();

  const cognitiveLoad: number = typeof cognitiveCtx.cognitiveLoad === 'number'
    ? cognitiveCtx.cognitiveLoad
    : 0;

  const theme: string = typeof themeCtx.theme === 'string'
    ? themeCtx.theme
    : 'dark';

  const isVoiceActive: boolean = !!voiceCtx.isVoiceActive;
  const isListening: boolean = !!voiceCtx.isListening;
  const isProcessing: boolean = !!voiceCtx.isProcessing;
  const recognitionError: string | null =
    typeof voiceCtx.error === 'string' ? voiceCtx.error : null;

  const statusLabel: VoiceStatusSummary['statusLabel'] = useMemo(() => {
    if (recognitionError) return 'error';
    if (!isVoiceActive) return 'inactive';
    if (isProcessing) return 'processing';
    if (isListening) return 'listening';
    return 'ready';
  }, [recognitionError, isVoiceActive, isProcessing, isListening]);

  return {
    statusLabel,
    isVoiceActive,
    isListening,
    isProcessing,
    recognitionError,
    cognitiveLoad,
    theme,
    isDyslexic: !!dyslexiaFontEnabled,
  };
};

export default useVoiceStatus;
