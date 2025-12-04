// components/Offline/ErrorNotice.tsx
import React, { useState, useEffect, useCallback } from 'react';
import { useEmotionalResonanceContext } from '@/context/EmotionalResonanceContext';
import { useVoiceContext } from '@/context/VoiceContext';
import { useDyslexiaFont } from '@/hooks/accessibility/useDyslexiaFont';
import { useCognitiveLoad } from '@/hooks/cognitive/useCognitiveLoad';
import GentleTitle from '../ui/GentleTitle';
import ResonanceIndicator from '../ui/ResonanceIndicator';
import { cn } from '@/lib/utils/cn';
import { useSessionMemory } from '@/hooks/useSessionMemory';
import { useTripStorage } from '@/hooks/offline/useTripStorage';

interface ErrorNoticeProps {
  errorType: 'offline' | 'connection' | 'timeout' | 'general';
  retryAction?: () => void;
  customMessage?: string;
}

type ErrorConfigKey = 'offline' | 'connection' | 'timeout' | 'general';

const errorConfig: Record<
  ErrorConfigKey,
  {
    title: string;
    description: string;
    icon: string;
    color: string;
    actions: Array<'retry' | 'offline'>;
  }
> = {
  offline: {
    title: 'Gentle Disconnection',
    description: 'You seem to be offline. Some features may be limited.',
    icon: '📡',
    color: 'bg-blue-100',
    actions: ['retry', 'offline'],
  },
  connection: {
    title: 'Connection Interrupted',
    description: 'We lost connection to our travel guides.',
    icon: '🔌',
    color: 'bg-yellow-100',
    actions: ['retry'],
  },
  timeout: {
    title: 'Taking Too Long',
    description: 'The journey details are taking longer than expected.',
    icon: '⏳',
    color: 'bg-orange-100',
    actions: ['retry', 'offline'],
  },
  general: {
    title: 'Gentle Hiccup',
    description: 'Something unexpected happened on our journey.',
    icon: '🛟',
    color: 'bg-purple-100',
    actions: ['retry'],
  },
};

const ErrorNotice: React.FC<ErrorNoticeProps> = ({
  errorType = 'general',
  retryAction,
  customMessage,
}) => {
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true,
  );
  const [showDetails, setShowDetails] = useState(false);
  const [lastRetryTime, setLastRetryTime] = useState<number | null>(null);

  // 🔧 Use the hook, not a non-existent context export
  const resonanceContext = useEmotionalResonanceContext() as any;
  const voiceContext = useVoiceContext();
  const { isDyslexic } = useDyslexiaFont();
  const { cognitiveLoadLevel } = useCognitiveLoad();

  type ErrorRetryMemory = { errorType: string; timestamp: number };
  const { storeMemory } = useSessionMemory<ErrorRetryMemory>('errorNoticeRetry', {
    errorType,
    timestamp: Date.now(),
  });

  const { offlineTrips } = useTripStorage();
  const hasOfflineTrips = offlineTrips.length > 0;

  const { isVoiceActive, registerVoiceCommand, unregisterVoiceCommand } = voiceContext;

  // Safely derive currentResonance from the emotional context
  const currentResonance: number =
    typeof resonanceContext?.currentResonance === 'number'
      ? resonanceContext.currentResonance
      : 0.5;

  // Map numeric resonance to phase + intensity locally
  const getResonanceStyle = useCallback(() => {
    const level = Math.max(0, Math.min(1, currentResonance));

    let phase: 'calm' | 'content' | 'uplifted' | 'intense' | 'turbulent' = 'calm';

    if (level < 0.25) {
      phase = 'calm';
    } else if (level < 0.5) {
      phase = 'content';
    } else if (level < 0.7) {
      phase = 'uplifted';
    } else if (level < 0.9) {
      phase = 'intense';
    } else {
      phase = 'turbulent';
    }

    const intensity = level;

    const baseColors: Record<typeof phase, string> = {
      calm: 'rgba(200, 230, 255, 0.92)',
      content: 'rgba(220, 255, 220, 0.92)',
      uplifted: 'rgba(255, 245, 200, 0.92)',
      intense: 'rgba(255, 220, 180, 0.92)',
      turbulent: 'rgba(255, 200, 200, 0.92)',
    };

    return {
      backgroundColor: baseColors[phase],
      borderColor: `rgba(100, 100, 100, ${0.1 + intensity * 0.2})`,
      boxShadow: `0 4px 20px rgba(0, 0, 0, ${0.05 + intensity * 0.05})`,
    };
  }, [currentResonance]);

  const currentConfig = errorConfig[errorType];

  // Handle retry action with cooldown
  const handleRetry = useCallback(() => {
    if (lastRetryTime && Date.now() - lastRetryTime < 5000) {
      return;
    }

    setLastRetryTime(Date.now());

    if (retryAction) {
      retryAction();
    } else if (typeof window !== 'undefined') {
      window.location.reload();
    }

    // Store session data for potential recovery
    void storeMemory({
      errorType,
      timestamp: Date.now(),
    });
  }, [lastRetryTime, retryAction, errorType, storeMemory]);

  // Register voice commands
  useEffect(() => {
    if (!isVoiceActive) return;

    const commands: Record<string, () => void> = {
      'retry connection': handleRetry,
      'show error details': () => setShowDetails(true),
      'hide error details': () => setShowDetails(false),
      'toggle error details': () => setShowDetails(prev => !prev),
      'use offline mode': () => {
        if (typeof window !== 'undefined') {
          window.location.href = '/offline-mode/trips';
        }
      },
    };

    Object.entries(commands).forEach(([command, action]) => {
      registerVoiceCommand(command, action);
    });

    return () => {
      Object.keys(commands).forEach(command => {
        unregisterVoiceCommand(command);
      });
    };
  }, [isVoiceActive, handleRetry, registerVoiceCommand, unregisterVoiceCommand]);

  // Monitor online status
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    if (typeof window !== 'undefined') {
      window.addEventListener('online', handleOnline);
      window.addEventListener('offline', handleOffline);
    }

    return () => {
      if (typeof window !== 'undefined') {
        window.removeEventListener('online', handleOnline);
        window.removeEventListener('offline', handleOffline);
      }
    };
  }, []);

  // Auto-retry when connection is restored
  useEffect(() => {
    if (isOnline && errorType === 'offline') {
      const timer = setTimeout(() => {
        handleRetry();
      }, 3000);

      return () => clearTimeout(timer);
    }
  }, [isOnline, errorType, handleRetry]);

  // Cognitive load protection - simplify when load is high
  const isSimplified = cognitiveLoadLevel > 70;

  return (
    <div
      className={cn(
        'fixed inset-0 z-[9999] flex items-center justify-center p-4',
        'transition-all duration-500 backdrop-blur-sm',
      )}
      style={{ backgroundColor: 'rgba(245, 248, 250, 0.85)' }}
      aria-live="assertive"
      aria-label="Error notice"
    >
      <div
        className={cn(
          'rounded-2xl p-6 w-full max-w-md',
          'border-2 shadow-xl transform transition-transform duration-500',
          'flex flex-col space-y-4',
          currentConfig.color,
        )}
        style={getResonanceStyle()}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <span className="text-4xl" aria-hidden="true">
              {currentConfig.icon}
            </span>
            <GentleTitle className="text-xl">
              {currentConfig.title}
            </GentleTitle>
          </div>
          <ResonanceIndicator size="small" />
        </div>

        <p
          className={cn(
            'opacity-90',
            isDyslexic ? 'font-opendyslexic' : 'font-sans',
          )}
        >
          {customMessage || currentConfig.description}
        </p>

        {!isSimplified && (
          <div className="space-y-3">
            {errorType === 'offline' && (
              <div className="flex items-center">
                <div
                  className={cn(
                    'w-3 h-3 rounded-full mr-2',
                    isOnline ? 'bg-green-500 animate-pulse' : 'bg-red-500',
                  )}
                />
                <span
                  className={cn(
                    isDyslexic ? 'font-opendyslexic' : 'font-sans',
                  )}
                >
                  {isOnline ? 'Connection restored!' : 'Still offline...'}
                </span>
              </div>
            )}

            {showDetails && (
              <div
                className={cn(
                  'p-3 rounded-lg bg-white bg-opacity-50 text-sm',
                  isDyslexic ? 'font-opendyslexic' : 'font-sans',
                )}
              >
                <p>Error type: {errorType}</p>
                <p>
                  Last retry:{' '}
                  {lastRetryTime
                    ? new Date(lastRetryTime).toLocaleTimeString()
                    : 'Never'}
                </p>
                <p>Connection: {isOnline ? 'Online' : 'Offline'}</p>
                <p>Session: {hasOfflineTrips ? 'Has saved trips' : 'No saved trips'}</p>
              </div>
            )}
          </div>
        )}

        <div className="flex flex-wrap gap-3 pt-2">
          {currentConfig.actions.includes('retry') && (
            <button
              onClick={handleRetry}
              disabled={!!(lastRetryTime && Date.now() - lastRetryTime < 5000)}
              className={cn(
                'px-4 py-2 rounded-lg transition-all flex items-center',
                'bg-blue-500 text-white hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-300',
                'disabled:opacity-50 disabled:cursor-not-allowed',
                isDyslexic
                  ? 'font-opendyslexic font-semibold'
                  : 'font-sans font-medium',
              )}
              aria-label="Retry connection"
            >
              {lastRetryTime && Date.now() - lastRetryTime < 5000 ? (
                <>
                  <span className="animate-spin mr-2">🌀</span>
                  Calming...
                </>
              ) : (
                'Try Again Gently'
              )}
            </button>
          )}

          {currentConfig.actions.includes('offline') && hasOfflineTrips && (
            <button
              onClick={() => {
                if (typeof window !== 'undefined') {
                  window.location.href = '/offline-mode/trips';
                }
              }}
              className={cn(
                'px-4 py-2 rounded-lg transition-all',
                'bg-gray-100 hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-gray-300',
                isDyslexic ? 'font-opendyslexic' : 'font-sans',
              )}
              aria-label="Use offline mode"
            >
              Use Saved Journeys
            </button>
          )}

          {!isSimplified && (
            <button
              onClick={() => setShowDetails(prev => !prev)}
              className={cn(
                'px-3 py-2 rounded-lg transition-all',
                'text-gray-600 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-gray-300',
                isDyslexic ? 'font-opendyslexic' : 'font-sans',
              )}
              aria-label={showDetails ? 'Hide details' : 'Show details'}
            >
              {showDetails ? 'Less Details' : 'More Details'}
            </button>
          )}
        </div>

        {isSimplified && (
          <p
            className={cn(
              'text-xs opacity-70 italic pt-2',
              isDyslexic ? 'font-opendyslexic' : 'font-sans',
            )}
          >
            Simplified view due to cognitive load. We care about your focus.
          </p>
        )}
      </div>
    </div>
  );
};

export default ErrorNotice;
