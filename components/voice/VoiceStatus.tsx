// components/voice/VoiceStatus.tsx
'use client';

// components/Voice/VoiceStatus.tsx
import React, {
  useState,
  useEffect,
  useMemo,
  useContext,
  useCallback,
} from 'react';
import {
  EmotionalResonanceContext,
  VoiceContext,
  CognitiveLoadContext,
  ThemeContext,
} from '@/context';
import { useDyslexiaFont } from '@/hooks/accessibility';
import { cn } from '@/utils/cn';

interface VoiceStatusProps {
  compact?: boolean;
  className?: string;
}

const SOULPRINT_SAFE = 'safe';

export default function VoiceStatus({
  compact = false,
  className = '',
}: VoiceStatusProps) {
  const emotionalCtx = (useContext(EmotionalResonanceContext as any) || {}) as any;
  const voiceCtx = (useContext(VoiceContext as any) || {}) as any;
  const cognitiveCtx = (useContext(CognitiveLoadContext as any) || {}) as any;
  const themeCtx = (useContext(ThemeContext as any) || {}) as any;

  const { dyslexiaFontEnabled } = useDyslexiaFont();

  const cognitiveLoad: number = cognitiveCtx.cognitiveLoad ?? 0;
  const theme: string = themeCtx.theme ?? 'dark';

  const isVoiceActive: boolean = !!voiceCtx.isVoiceActive;
  const isListening: boolean = !!voiceCtx.isListening;
  const isProcessing: boolean = !!voiceCtx.isProcessing;
  const recognitionError: string | null = voiceCtx.error ?? null;

  const [showTooltip, setShowTooltip] = useState(false);
  const [errorDismissed, setErrorDismissed] = useState(false);

  const statusMessage = useMemo(() => {
    if (recognitionError && !errorDismissed) {
      return 'Voice error: ' + recognitionError;
    }

    if (!isVoiceActive) {
      return 'Voice is inactive';
    }

    if (isProcessing) {
      return 'Listening and processing…';
    }

    if (isListening) {
      return 'Listening…';
    }

    return 'Voice is ready';
  }, [recognitionError, errorDismissed, isVoiceActive, isProcessing, isListening]);

  // Auto-hide tooltip after delay
  useEffect(() => {
    if (!showTooltip) return;

    const timer = setTimeout(() => {
      setShowTooltip(false);
    }, cognitiveLoad > 70 ? 5000 : 3000);

    return () => clearTimeout(timer);
  }, [showTooltip, cognitiveLoad]);

  // Handle error dismissal
  const handleDismissError = useCallback(() => {
    setErrorDismissed(true);
    setTimeout(() => setErrorDismissed(false), 10000);
  }, []);

  const compactClass = compact ? 'px-2 py-1 text-xs' : 'px-3 py-2 text-sm';
  const loadLevel =
    cognitiveLoad > 80 ? 'high' : cognitiveLoad > 50 ? 'medium' : 'low';

  const badgeClasses = cn(
    'inline-flex items-center rounded-full border text-xs font-medium',
    compactClass,
    loadLevel === 'high' && 'bg-red-100 text-red-800 border-red-200',
    loadLevel === 'medium' &&
      'bg-yellow-50 text-yellow-800 border-yellow-200',
    loadLevel === 'low' && 'bg-emerald-50 text-emerald-800 border-emerald-200'
  );

  const themeBadge =
    theme === 'dark'
      ? 'bg-slate-900 text-slate-100 border-slate-700'
      : 'bg-slate-100 text-slate-800 border-slate-300';

  const containerClasses = cn(
    'relative inline-flex flex-col space-y-1',
    className
  );

  const showErrorBadge = !!recognitionError && !errorDismissed;

  return (
    <div
      className={containerClasses}
      data-soulprint={SOULPRINT_SAFE}
      aria-live="polite"
    >
      {/* Primary status badge */}
      <div className="flex flex-wrap items-center gap-2">
        <span className={badgeClasses}>
          <span
            className={cn(
              'mr-1 inline-block h-2 w-2 rounded-full',
              isListening && 'bg-emerald-500 animate-pulse',
              !isListening &&
                isVoiceActive &&
                'bg-emerald-400',
              !isVoiceActive && 'bg-gray-400'
            )}
          />
          <span className={dyslexiaFontEnabled ? 'font-dyslexia' : ''}>
            {statusMessage}
          </span>
        </span>

        {/* Theme + load */}
        {!compact && (
          <span
            className={cn(
              'inline-flex items-center rounded-full border px-2 py-1 text-[0.7rem]',
              themeBadge
            )}
          >
            <span className="mr-1 h-1.5 w-4 overflow-hidden rounded-full bg-slate-700">
              <span
                className={cn(
                  'block h-full rounded-full bg-emerald-400 transition-all',
                  loadLevel === 'high' && 'w-full bg-red-400',
                  loadLevel === 'medium' && 'w-2/3 bg-yellow-400',
                  loadLevel === 'low' && 'w-1/3 bg-emerald-400'
                )}
              />
            </span>
            <span>{Math.round(cognitiveLoad)}% load</span>
          </span>
        )}

        {/* Error badge */}
        {showErrorBadge && (
          <button
            type="button"
            onClick={handleDismissError}
            className={cn(
              'inline-flex items-center rounded-full border px-2 py-1 text-[0.7rem]',
              'bg-red-50 text-red-800 border-red-200 hover:bg-red-100'
            )}
          >
            <span className="mr-1 inline-block h-1.5 w-1.5 rounded-full bg-red-500" />
            <span>Voice issue – tap to dismiss</span>
          </button>
        )}
      </div>

      {/* Compact tooltip */}
      {compact && showTooltip && (
        <div
          className={cn(
            'absolute bottom-full left-1/2 z-10 mb-2 -translate-x-1/2 rounded-lg bg-gray-800 px-2 py-1 text-xs text-white',
            cognitiveLoad > 80 ? 'text-xs' : 'text-sm'
          )}
        >
          <div className="absolute bottom-0 left-1/2 h-2 w-2 -translate-x-1/2 translate-y-1 rotate-45 bg-gray-800" />
          {statusMessage}
        </div>
      )}

      {/* Expanded tooltip for errors */}
      {!compact && showTooltip && recognitionError && !errorDismissed && (
        <div className="mt-1 rounded-lg bg-red-50 p-2 text-xs text-red-800">
          <p className={dyslexiaFontEnabled ? 'font-dyslexia' : ''}>
            Voice system reported: {recognitionError}
          </p>
        </div>
      )}
    </div>
  );
}
