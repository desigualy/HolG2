// components/voice/VoiceNavigation.tsx
'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useVoiceProcessing } from '@/hooks/voice/useVoiceProcessing';

export interface VoiceNavigationMapping {
  phrase: string;
  path: string;
}

export interface VoiceNavigationProps {
  mappings?: VoiceNavigationMapping[];
  /** Minimum resonance/confidence required before we trust a command */
  resonance?: number;
  className?: string;
}

/**
 * Lightweight voice → route navigator.
 * Listens for navigation-intent commands coming from the voice pipeline.
 */
export function VoiceNavigation({
  mappings,
  resonance = 0.7,
  className,
}: VoiceNavigationProps) {
  const router = useRouter();
  const voice = useVoiceProcessing();
  const transcript: string = voice?.transcript || '';

  const [lastCommand, setLastCommand] = useState<string | null>(null);

  const commandMap = useMemo<Record<string, string>>(
    () => ({
      // sensible defaults for HolidayGo2 offline + core flows
      'open home': '/',
      'open journeys': '/Journeys',
      'open offline journeys': '/offline-mode/trips',
      'open offline errors': '/offline-mode/errors',
      'open gallery': '/Gallery',
      'open profile': '/Profile',
      ...(mappings || []).reduce<Record<string, string>>((acc, m) => {
        acc[m.phrase.toLowerCase()] = m.path;
        return acc;
      }, {}),
    }),
    [mappings],
  );

  useEffect(() => {
    if (!transcript) return;
    if (!voice) return;

    const lower = transcript.toLowerCase();

    // If we have intent metadata from the pipeline, honour it
    const intent = voice.intentType || voice.intent || '';
    const confidence = typeof voice.confidence === 'number' ? voice.confidence : 1;

    if (intent === 'navigation' && confidence < resonance) {
      return;
    }

    for (const [phrase, path] of Object.entries(commandMap)) {
      if (lower.includes(phrase)) {
        if (lastCommand === phrase) {
          // avoid spam re-navigation on repeated transcripts
          return;
        }

        setLastCommand(phrase);
        router.push(path);
        break;
      }
    }
  }, [transcript, voice, commandMap, router, resonance, lastCommand]);

  if (!transcript) return null;

  return (
    <div
      className={[
        'pointer-events-none fixed bottom-24 right-4 z-30 rounded-xl bg-black/60 px-3 py-1.5 text-xs text-white shadow-lg shadow-black/40 backdrop-blur-md',
        className || '',
      ]
        .join(' ')
        .trim()}
      aria-live="polite"
    >
      <span className="font-semibold text-emerald-300">Voice nav:</span>{' '}
      <span className="text-emerald-100">
        {lastCommand ? `Heard “${lastCommand}”` : 'Listening for navigation commands…'}
      </span>
    </div>
  );
}

export default VoiceNavigation;
