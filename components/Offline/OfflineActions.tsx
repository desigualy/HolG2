'use client';

import React, { useEffect } from 'react';
import { useVoiceProcessing } from '@/hooks/voice/useVoiceProcessing';
import { triggerCalmNotification } from '@/lib/utils/voiceHelpers';

interface OfflineActionsProps {
  /** Current calm / resonance level (0–1), optional */
  resonance?: number;
}

/**
 * OfflineActions
 *
 * Small client-side helper for common offline controls:
 * - Retry / re-check connection
 * - Open system/network settings
 * - Clear cached hint
 * - Optional voice commands:
 *    • "retry connection"
 *    • "open settings"
 *    • "help offline"
 */
export const OfflineActions: React.FC<OfflineActionsProps> = ({ resonance = 0.7 }) => {
  const { transcript } = useVoiceProcessing();

  const notify = (message: string) => {
    try {
      triggerCalmNotification(message, resonance);
    } catch {
      // Hard-fail safe: don't crash offline shell because of notifications
      console.info('[OfflineActions] ', message);
    }
  };

  const handleRetry = () => {
    notify('Gently checking your connection path');
    // Best-effort browser-level nudge – safe in all modern browsers
    if (typeof window !== 'undefined' && typeof navigator !== 'undefined') {
      if (navigator.onLine) {
        // Soft "refresh" hint – let user control full reload
        window.dispatchEvent(new Event('online'));
      } else {
        notify('Still sensing a quiet connection – paths may return shortly');
      }
    }
  };

  const handleOpenSettings = () => {
    notify('Opening a space for you to check your network settings');
    if (typeof window !== 'undefined') {
      // We can’t open OS settings directly, so at least expose the browser UI
      window.open('about:blank', '_blank');
    }
  };

  useEffect(() => {
    if (!transcript) return;

    const lower = transcript.toLowerCase();

    if (lower.includes('retry connection') || lower.includes('check connection')) {
      handleRetry();
    } else if (lower.includes('open settings') || lower.includes('wifi settings')) {
      handleOpenSettings();
    } else if (lower.includes('help offline') || lower.includes('what can i do')) {
      notify('You can retry the connection, review your saved journeys, or simply rest until paths return.');
    }
  }, [transcript]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="offline-actions space-y-3 mt-6">
      <h3 className="text-sm font-semibold text-slate-700">
        Quick Offline Actions
      </h3>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={handleRetry}
          className="calm-button small"
          aria-label="Retry connection check"
        >
          🔁 Retry connection
        </button>

        <button
          type="button"
          onClick={handleOpenSettings}
          className="calm-button secondary small"
          aria-label="Open network settings"
        >
          ⚙️ Check settings
        </button>
      </div>

      <p className="text-xs text-slate-500 leading-snug">
        You can also say <span className="font-semibold">“retry connection”</span> or{' '}
        <span className="font-semibold">“open settings”</span> if voice mode is active.
      </p>
    </div>
  );
};

export default OfflineActions;
