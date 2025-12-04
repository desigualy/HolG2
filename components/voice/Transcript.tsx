// components/voice/Transcript.tsx
'use client';

import { useEffect, useMemo, useState } from 'react';
import { useVoiceProcessing } from '@/hooks/voice/useVoiceProcessing';
import VoiceVisualizer from './VoiceVisualizer';

export interface TranscriptProps {
  /** Maximum number of words to keep in the visible transcript */
  maxWords?: number;
  /** Start open whenever new audio comes in */
  autoOpenOnSpeech?: boolean;
  /** Optional external close handler */
  onClose?: () => void;
  /** Extra classes for the outer container */
  className?: string;
}

/**
 * Live transcript panel with a soft visualizer underneath.
 * Completely decoupled from the old VoiceContext / setShowTranscript pattern.
 */
export function Transcript({
  maxWords = 120,
  autoOpenOnSpeech = true,
  onClose,
  className,
}: TranscriptProps) {
  // Use the voice processing hook directly so hooks order stays stable
  const voice = useVoiceProcessing();
  const rawTranscript: string = voice?.transcript || '';
  const isListening: boolean = !!voice?.isListening;

  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [buffer, setBuffer] = useState<string>('');

  // When the hook gives us new transcript, capture and optionally open panel
  useEffect(() => {
    if (!rawTranscript) return;
    setBuffer(rawTranscript);
    if (autoOpenOnSpeech) {
      setIsOpen(true);
    }
  }, [rawTranscript, autoOpenOnSpeech]);

  // Tokenise to words, then apply display window
  const words = useMemo(
    () => buffer.trim().split(/\s+/).filter(Boolean),
    [buffer],
  );

  const displayWords = useMemo(
    () => (maxWords > 0 ? words.slice(-maxWords) : words),
    [words, maxWords],
  );

  const handleClose = () => {
    setIsOpen(false);
    if (onClose) onClose();
  };

  if (!buffer && !isListening) {
    // Nothing to show, keep the UI silent
    return null;
  }

  return (
    <section
      className={[
        'fixed bottom-4 right-4 z-40 w-full max-w-md rounded-2xl border border-emerald-200 bg-white/90 shadow-xl shadow-emerald-100/60 backdrop-blur-md transition-transform',
        isOpen ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0 pointer-events-none',
        className || '',
      ]
        .join(' ')
        .trim()}
      aria-label="Live voice transcript"
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-emerald-50 px-4 py-2.5">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-emerald-100">
            <span
              className={[
                'inline-flex h-3 w-3 rounded-full',
                isListening ? 'bg-emerald-500 animate-pulse' : 'bg-emerald-300',
              ].join(' ')}
            />
          </span>
          <div className="flex flex-col">
            <span className="text-sm font-semibold text-emerald-800">
              Voice Transcript
            </span>
            <span className="text-[11px] text-emerald-600">
              {isListening ? 'Listening…' : 'Paused – tap to resume in Ch@'}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={handleClose}
          className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-transparent text-sm text-gray-500 hover:border-gray-300 hover:text-gray-800"
          aria-label="Close transcript"
        >
          ×
        </button>
      </div>

      {/* Body */}
      <div className="max-h-48 overflow-y-auto px-4 py-3 text-sm leading-relaxed text-gray-800">
        <p className="whitespace-pre-wrap">
          {displayWords.map((word, index) => (
            <span
              key={`${index}-${word}-${buffer.length}`}
              className={
                index === displayWords.length - 1 && isListening
                  ? 'bg-emerald-50 px-0.5 rounded-sm'
                  : undefined
              }
            >
              {word}{' '}
            </span>
          ))}
        </p>
      </div>

      {/* Visualiser footer */}
      <div className="border-t border-emerald-50 px-4 py-3">
        <VoiceVisualizer isActive={isListening} />
      </div>
    </section>
  );
}

export default Transcript;
