// components/Minions/MinionNetworkOverlay.tsx
'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useEmotionalResonanceContext } from '@/context/EmotionalResonanceContext';
import { useVoiceContext } from '@/context/VoiceContext';
import { useDyslexiaFont } from '@/hooks/accessibility/useDyslexiaFont';
import { useCognitiveLoad } from '@/hooks/cognitive/useCognitiveLoad';
import { useSoulprintContinuity } from '@/hooks/soulprint/useSoulprintContinuity';
import GentleTitle from '../ui/GentleTitle';
import ResonanceIndicator from '../ui/ResonanceIndicator';
import { cn } from '@/lib/utils/cn';

type MinionStatus = 'active' | 'idle' | 'warning' | 'error';

// Minion agent configuration
const MINIONS: Array<{
  id: string;
  name: string;
  description: string;
  icon: string;
  status: MinionStatus;
}> = [
  {
    id: 'dogsbodi',
    name: 'DogsBod-i',
    description: 'Background processor clearing latency',
    icon: '🧹',
    status: 'active',
  },
  {
    id: 'heal',
    name: 'He@l',
    description: 'Emotional monitor detecting distress',
    icon: '🩺',
    status: 'idle',
  },
  {
    id: 'misstriv',
    name: 'Miss Triv',
    description: 'Static fallback logic and FAQs',
    icon: '📜',
    status: 'idle',
  },
  {
    id: 'captain',
    name: 'Captain F@il-Safe',
    description: 'Crash watcher and session recovery',
    icon: '🛟',
    status: 'idle',
  },
];

const STATUS_COLORS: Record<MinionStatus, string> = {
  active: 'bg-green-400',
  idle: 'bg-blue-400',
  warning: 'bg-yellow-400',
  error: 'bg-red-500',
};

const STATUS_LABELS: Record<MinionStatus, string> = {
  active: 'Active',
  idle: 'Idle',
  warning: 'Needs attention',
  error: 'Critical issue',
};

const MinionNetworkOverlay: React.FC = () => {
  const [isVisible, setIsVisible] = useState(true);
  const [isExpanded, setIsExpanded] = useState(false);
  const [activeMinion, setActiveMinion] = useState<string | null>(null);
  const [minionStatus, setMinionStatus] = useState<Record<string, MinionStatus>>(
    Object.fromEntries(MINIONS.map(m => [m.id, m.status])),
  );

  // 🔧 Use the hook instead of direct context export
  const resonanceContext = useEmotionalResonanceContext() as any;
  const currentResonance: number =
    typeof resonanceContext?.currentResonance === 'number'
      ? resonanceContext.currentResonance
      : 0.5;

  const { isVoiceActive, registerVoiceCommand, unregisterVoiceCommand } =
    useVoiceContext();
  const { isDyslexic } = useDyslexiaFont();
  const { cognitiveLoadLevel } = useCognitiveLoad();
  const { soulprint } = useSoulprintContinuity();

  // Toggle overlay visibility
  const toggleVisibility = useCallback(() => {
    setIsVisible(prev => !prev);
  }, []);

  // Toggle expanded view
  const toggleExpanded = useCallback(() => {
    setIsExpanded(prev => {
      if (prev) setActiveMinion(null);
      return !prev;
    });
  }, []);

  // Handle minion selection
  const handleSelectMinion = useCallback((minionId: string) => {
    setActiveMinion(prev => (prev === minionId ? null : minionId));
  }, []);

  // Register voice commands
  useEffect(() => {
    if (!isVoiceActive) return;

    const commands: Record<string, () => void> = {
      'show minions': () => setIsVisible(true),
      'hide minions': () => setIsVisible(false),
      'toggle minions': toggleVisibility,
      'expand minions': () => setIsExpanded(true),
      'collapse minions': () => setIsExpanded(false),
      'toggle minion view': toggleExpanded,
    };

    Object.entries(commands).forEach(([command, action]) => {
      registerVoiceCommand(command, action);
    });

    return () => {
      Object.keys(commands).forEach(command => {
        unregisterVoiceCommand(command);
      });
    };
  }, [
    isVoiceActive,
    toggleVisibility,
    toggleExpanded,
    registerVoiceCommand,
    unregisterVoiceCommand,
  ]);

  // Simulate minion status changes
  useEffect(() => {
    if (!isVisible) return;

    const interval = setInterval(() => {
      setMinionStatus(prev => {
        const newStatus: Record<string, MinionStatus> = { ...prev };
        MINIONS.forEach(minion => {
          // Only change status if not in error state
          if (newStatus[minion.id] !== 'error') {
            const rand = Math.random();
            newStatus[minion.id] =
              rand > 0.95
                ? 'error'
                : rand > 0.85
                ? 'warning'
                : rand > 0.6
                ? 'active'
                : 'idle';
          }
        });
        return newStatus;
      });
    }, 15000);

    return () => clearInterval(interval);
  }, [isVisible]);

  // Adjust visibility based on cognitive load
  useEffect(() => {
    if (cognitiveLoadLevel > 75 && isExpanded) {
      setIsExpanded(false);
    }
    if (cognitiveLoadLevel > 85 && isVisible) {
      setIsVisible(false);
    }
  }, [cognitiveLoadLevel, isExpanded, isVisible]);

  // Apply resonance-based styling (numeric -> phase/intensity like Minions.tsx)
  const getResonanceStyle = useCallback(() => {
    const level = Math.max(0, Math.min(1, currentResonance || 0));

    let phase: 'calm' | 'content' | 'uplifted' | 'intense' | 'turbulent' =
      'calm';

    if (level < 0.25) phase = 'calm';
    else if (level < 0.5) phase = 'content';
    else if (level < 0.7) phase = 'uplifted';
    else if (level < 0.9) phase = 'intense';
    else phase = 'turbulent';

    const intensity = 0.4 + level * 0.4;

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
    };
  }, [currentResonance]);

  // Derive a label + percent for detail view
  const deriveResonanceView = () => {
    const level = Math.max(0, Math.min(1, currentResonance || 0));
    let phase: 'calm' | 'content' | 'uplifted' | 'intense' | 'turbulent' =
      'calm';

    if (level < 0.25) phase = 'calm';
    else if (level < 0.5) phase = 'content';
    else if (level < 0.7) phase = 'uplifted';
    else if (level < 0.9) phase = 'intense';
    else phase = 'turbulent';

    const intensity = 0.4 + level * 0.4;
    return {
      phase,
      intensityPercent: Math.round(intensity * 100),
    };
  };

  const {
    phase: resonancePhaseLabel,
    intensityPercent: resonanceIntensityPercent,
  } = deriveResonanceView();

  if (!isVisible) return null;

  // Our cn helper is string-only, so precompute conditional strings
  const overlaySizeClass = isExpanded
    ? 'w-80 min-h-[200px] max-h-[80vh]'
    : 'w-20 h-20';
  const overlayOpacityClass =
    cognitiveLoadLevel < 70 ? 'opacity-90 hover:opacity-100' : 'opacity-70';

  const contentLayoutClass = isExpanded
    ? 'flex flex-col'
    : 'grid grid-cols-2 grid-rows-2 gap-2';

  return (
    <div
      className={cn(
        'fixed bottom-4 right-4 z-[100] transition-all duration-500',
        overlaySizeClass,
        overlayOpacityClass,
      )}
      style={getResonanceStyle()}
      aria-live="polite"
      aria-label="Minion network status"
    >
      <div
        className={cn(
          'rounded-2xl border-2 p-3 h-full flex flex-col shadow-lg backdrop-blur-sm',
          'transition-all duration-300 ease-out',
        )}
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-2">
          <GentleTitle
            className={cn(
              'text-sm transition-opacity',
              isExpanded ? 'opacity-100' : 'opacity-0 absolute',
            )}
          >
            Agent Network
          </GentleTitle>

          <div className="flex items-center space-x-2">
            {/* use valid size values: 'small' | 'medium' | 'large' | 'compact' */}
            <ResonanceIndicator size={isExpanded ? 'medium' : 'small'} />
            <button
              onClick={toggleExpanded}
              aria-label={
                isExpanded ? 'Collapse minion view' : 'Expand minion view'
              }
              className={cn(
                'p-1 rounded-full focus:outline-none focus:ring-1 focus:ring-blue-300',
                'transition-transform hover:scale-110',
              )}
            >
              {isExpanded ? '↘' : '⛶'}
            </button>
            <button
              onClick={toggleVisibility}
              aria-label="Close minion network view"
              className={cn(
                'p-1 rounded-full focus:outline-none focus:ring-1 focus:ring-blue-300',
                'transition-transform hover:scale-110',
              )}
            >
              ×
            </button>
          </div>
        </div>

        {/* Content */}
        <div
          className={cn(
            'flex-1 overflow-hidden transition-all duration-300',
            contentLayoutClass,
          )}
        >
          {MINIONS.map(minion => {
            const status = minionStatus[minion.id];
            const isActive = activeMinion === minion.id;

            let iconAnimationClass = '';
            if (status === 'active') iconAnimationClass = 'animate-pulse';
            else if (status === 'warning') iconAnimationClass = 'animate-bounce';
            else if (status === 'error') iconAnimationClass = 'animate-ping';

            return (
              <div
                key={minion.id}
                className={cn(
                  'rounded-lg p-2 transition-all duration-300 cursor-pointer',
                  'flex items-center border border-transparent',
                  'hover:border-blue-300 focus:outline-none focus:ring-1 focus:ring-blue-300',
                  isExpanded
                    ? ''
                    : 'flex-col items-center justify-center',
                  isExpanded && isActive ? 'bg-white bg-opacity-50 shadow-inner' : '',
                )}
                onClick={() => isExpanded && handleSelectMinion(minion.id)}
                aria-label={`${minion.name} - ${STATUS_LABELS[status]}`}
                tabIndex={0}
                onKeyDown={e => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    handleSelectMinion(minion.id);
                  }
                }}
              >
                <div className="flex items-center">
                  <div className="relative">
                    <span
                      className={cn(
                        'text-2xl transition-transform',
                        isExpanded ? 'mr-3' : 'm-0',
                        iconAnimationClass,
                      )}
                      aria-hidden="true"
                    >
                      {minion.icon}
                    </span>
                    <span
                      className={cn(
                        'absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-white',
                        STATUS_COLORS[status],
                      )}
                      aria-hidden="true"
                    />
                  </div>

                  {isExpanded && (
                    <div className="flex-1 min-w-0">
                      <h3
                        className={cn(
                          'font-semibold truncate',
                          isDyslexic ? 'font-opendyslexic' : 'font-sans',
                        )}
                      >
                        {minion.name}
                      </h3>
                      <p
                        className={cn(
                          'text-xs opacity-80 truncate',
                          isDyslexic ? 'font-opendyslexic' : 'font-sans',
                        )}
                      >
                        {STATUS_LABELS[status]}
                      </p>
                    </div>
                  )}
                </div>

                {isExpanded && isActive && (
                  <div
                    className={cn(
                      'mt-2 pt-2 border-t border-gray-200 text-xs animate-fadeIn',
                      isDyslexic ? 'font-opendyslexic' : 'font-sans',
                    )}
                  >
                    <p>{minion.description}</p>
                    <div className="mt-1">
                      <span className="font-medium">Soulprint ID:</span>{' '}
                      {soulprint ? soulprint.slice(0, 8) : '—'}
                    </div>
                    <div className="mt-1">
                      <span className="font-medium">Resonance:</span>{' '}
                      {resonancePhaseLabel} ({resonanceIntensityPercent}%)
                    </div>
                    <div className="flex justify-between mt-2 text-[0.65rem]">
                      <span>Load: {cognitiveLoadLevel}%</span>
                      <span>Minion overlay</span>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default MinionNetworkOverlay;
