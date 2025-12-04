// components/Offline/OfflineErrorGuide.tsx
'use client';

import { useEffect, useState } from 'react';
import { useVoiceProcessing } from '@/hooks/voice/useVoiceProcessing';
import { triggerCalmNotification } from '@/lib/utils/voiceHelpers';
import { playResonanceSound } from '@/lib/audio/resonanceAudio';

type ErrorCause = 'network' | 'timeout' | 'auth' | 'server' | 'generic';

interface OfflineErrorGuideProps {
  errorCause: ErrorCause | string;
  resonance: number;
}

interface SolutionStep {
  step: string;
  details: string;
}

interface ErrorInfo {
  title: string;
  icon: string;
  description: string;
  solutions: SolutionStep[];
}

const errorMap: Record<string, ErrorInfo> = {
  network: {
    title: 'Connection Path Disrupted',
    icon: '📡',
    description:
      'Your device lost its connection to the journey network. Your saved paths are still safe.',
    solutions: [
      {
        step: 'Check signal strength',
        details: 'Look for Wi-Fi or mobile data indicators on your device.'
      },
      {
        step: 'Toggle connectivity',
        details: 'Turn airplane mode on, wait 10 seconds, then turn it off.'
      },
      {
        step: 'Try another network',
        details: 'If possible, connect to a different Wi-Fi or hotspot.'
      }
    ]
  },
  timeout: {
    title: 'Path Took Too Long',
    icon: '⏳',
    description:
      'The journey request took longer than the network was willing to wait.',
    solutions: [
      {
        step: 'Wait a few minutes',
        details: 'Temporary network slowdowns usually resolve on their own.'
      },
      {
        step: 'Close heavy apps',
        details: 'Other apps using video or downloads can slow things down.'
      },
      {
        step: 'Try again later',
        details: 'Paths usually restore within 1–2 hours.'
      }
    ]
  },
  auth: {
    title: 'Travel Identity Not Confirmed',
    icon: '🔐',
    description:
      'We couldn’t confirm your account identity for this journey request.',
    solutions: [
      {
        step: 'Check you are signed in',
        details: 'Open your profile and confirm your account is active.'
      },
      {
        step: 'Refresh your session',
        details: 'Sign out, then sign back in to refresh your session.'
      },
      {
        step: 'Check time & date',
        details: 'Incorrect device time can confuse secure connections.'
      }
    ]
  },
  server: {
    title: 'Sanctuary is Resting',
    icon: '🛡️',
    description:
      'Our journey servers are briefly unavailable or under maintenance.',
    solutions: [
      {
        step: 'Pause and breathe',
        details:
          'Your saved journeys and soulprints are still safely preserved.'
      },
      {
        step: 'Use offline mode',
        details:
          'Open Offline Mode to access cached journeys and calm guidance.'
      },
      {
        step: 'Try again later',
        details: 'Paths usually restore within 1–2 hours.'
      }
    ]
  },
  generic: {
    title: 'Quiet Connection Path',
    icon: '🔇',
    description: 'The journey network is currently silent.',
    solutions: [
      {
        step: 'Check device connection',
        details: 'Ensure Wi-Fi or mobile data is enabled in settings.'
      },
      {
        step: 'Restart connection',
        details: 'Toggle airplane mode on, wait, then turn it off.'
      },
      {
        step: 'Seek better reception',
        details: 'Move to an area with stronger signal if you can.'
      }
    ]
  }
};

export default function OfflineErrorGuide({
  errorCause,
  resonance
}: OfflineErrorGuideProps) {
  const [expandedKey, setExpandedKey] = useState<string | null>(null);
  const { transcript } = useVoiceProcessing();

  const info = errorMap[errorCause] ?? errorMap.generic;

  // Voice commands: expand / collapse first step, go to offline pages
  useEffect(() => {
    if (!transcript) return;

    const lower = transcript.toLowerCase();

    if (lower.includes('explain more') || lower.includes('show steps')) {
      setExpandedKey(`${errorCause}-0`);
      playResonanceSound(resonance);
      triggerCalmNotification('Opening gentle guidance', resonance);
    }

    if (lower.includes('hide details')) {
      setExpandedKey(null);
      triggerCalmNotification('Hiding details', resonance);
    }

    if (lower.includes('offline home')) {
      window.location.href = '/Offline-Mode';
    }

    if (lower.includes('offline journeys') || lower.includes('show trips')) {
      window.location.href = '/Offline-Mode/trips';
    }
  }, [transcript, errorCause, resonance]);

  return (
    <div className="error-guide">
      <div className="error-header">
        <div className="error-icon">{info.icon}</div>
        <h2 className="error-title">{info.title}</h2>
      </div>

      <p className="error-description">{info.description}</p>

      <div className="solutions-container">
        <h3 className="solutions-title">Gentle Pathfinding Steps</h3>

        {info.solutions.map((solution, index) => {
          const key = `${errorCause}-${index}`;
          const isExpanded = expandedKey === key;

          return (
            <div
              key={key}
              className={`solution-card ${isExpanded ? 'expanded' : ''}`}
              onClick={() =>
                setExpandedKey(isExpanded ? null : key)
              }
              aria-label={`Solution ${index + 1}: ${solution.step}`}
            >
              <div className="solution-header">
                <div className="step-number">{index + 1}</div>
                <h4 className="step-title">{solution.step}</h4>
                <div className="step-toggle">{isExpanded ? '−' : '+'}</div>
              </div>

              {isExpanded && (
                <p className="step-details">{solution.details}</p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
