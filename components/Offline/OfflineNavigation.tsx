// components/Offline/OfflineNavigation.tsx
'use client';

import { useEffect } from 'react';
import { useVoiceProcessing } from '@/hooks/voice/useVoiceProcessing';
import { triggerCalmNotification } from '@/lib/utils/voiceHelpers';

interface OfflineNavigationProps {
  resonance: number;
}

export default function OfflineNavigation({
  resonance
}: OfflineNavigationProps) {
  const { transcript } = useVoiceProcessing();

  useEffect(() => {
    if (!transcript) return;

    const lower = transcript.toLowerCase();

    if (lower.includes('offline home') || lower.includes('go home')) {
      triggerCalmNotification('Returning to offline sanctuary', resonance);
      window.location.href = '/Offline-Mode';
    }

    if (lower.includes('offline trips') || lower.includes('show journeys')) {
      triggerCalmNotification('Opening offline journeys', resonance);
      window.location.href = '/Offline-Mode/trips';
    }
  }, [transcript, resonance]);

  return (
    <div className="offline-navigation">
      <button
        className="calm-button"
        onClick={() => {
          triggerCalmNotification('Returning to offline sanctuary', resonance);
          window.location.href = '/Offline-Mode';
        }}
      >
        Offline Home
      </button>
      <button
        className="calm-button secondary"
        onClick={() => {
          triggerCalmNotification('Opening offline journeys', resonance);
          window.location.href = '/Offline-Mode/trips';
        }}
      >
        Offline Journeys
      </button>
    </div>
  );
}
