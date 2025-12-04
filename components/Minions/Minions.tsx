// components/Minions/Minions.tsx
'use client';

import React, { useState, useEffect, useCallback } from 'react';
import MinionNetworkOverlay from './MinionNetworkOverlay'; // kept for canon, even if unused for now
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
  color: string;
}> = [
  {
    id: 'dogsbodi',
    name: 'DogsBod-i',
    description: 'Background processor clearing latency',
    icon: '🧹',
    status: 'active',
    color: 'bg-amber-100',
  },
  {
    id: 'heal',
    name: 'He@l',
    description: 'Emotional monitor detecting distress',
    icon: '🩺',
    status: 'idle',
    color: 'bg-teal-100',
  },
  {
    id: 'misstriv',
    name: 'Miss Triv',
    description: 'Static fallback logic and FAQs',
    icon: '📜',
    status: 'idle',
    color: 'bg-violet-100',
  },
  {
    id: 'captain',
    name: 'Captain F@il-Safe',
    description: 'Crash watcher and session recovery',
    icon: '🛟',
    status: 'idle',
    color: 'bg-cyan-100',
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

const Minions: React.FC = () => {
  const [isOverlayVisible, setIsOverlayVisible] = useState(false);
  const [isMinionViewOpen, setIsMinionViewOpen] = useState(false);
  const [activeMinion, setActiveMinion] = useState<string | null>(null);
  const [minionStatus, setMinionStatus] = useState<Record<string, MinionStatus>>(
    Object.fromEntries(MINIONS.map(m => [m.id, m.status])),
  );

  // 🔧 Use emotional resonance hook (no direct context export)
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
  const toggleOverlay = useCallback(() => {
    setIsOverlayVisible(prev => !prev);
    if (isOverlayVisible) {
      setIsMinionViewOpen(false);
      setActiveMinion(null);
    }
  }, [isOverlayVisible]);

  // Toggle minion view
  const toggleMinionView = useCallback(() => {
    setIsMinionViewOpen(prev => !prev);
    if (!isMinionViewOpen) {
      setIsOverlayVisible(true);
    }
  }, [isMinionViewOpen]);

  // Handle minion selection
  const handleSelectMinion = useCallback((minionId: string) => {
    setActiveMinion(prev => (prev === minionId ? null : minionId));
  }, []);

  // Register voice commands
  useEffect(() => {
    if (!isVoiceActive) return;

    const commands: Record<string, () => void> = {
      'show minions': () => setIsOverlayVisible(true),
      'hide minions': () => setIsOverlayVisible(false),
      'toggle minions': toggleOverlay,
      'open minion view': () => {
        setIsOverlayVisible(true);
        setIsMinionViewOpen(true);
      },
      'close minion view': () => setIsMinionViewOpen(false),
    };

    Object.entries(commands).forEach(([command, action]) => {
      registerVoiceCommand(command, action);
    });

    return () => {
      Object.keys(commands).forEach(command => {
        unregisterVoiceCommand(command);
      });
    };
  }, [isVoiceActive, toggleOverlay, registerVoiceCommand, unregisterVoiceCommand]);

  // Simulate minion status changes
  useEffect(() => {
    if (!isOverlayVisible) return;

    const interval = setInterval(() => {
      setMinionStatus(prev => {
        const newStatus: Record<string, MinionStatus> = { ...prev };
        MINIONS.forEach(minion => {
          // Only change status if not in error state
          if (newStatus[minion.id] !== 'error') {
            const rand = Math.random();
            newStatus[minion.id] =
              rand > 0.97
                ? 'error'
                : rand > 0.9
                ? 'warning'
                : rand > 0.65
                ? 'active'
                : 'idle';
          }
        });
        return newStatus;
      });
    }, 20000);

    return () => clearInterval(interval);
  }, [isOverlayVisible]);

  // Adjust visibility based on cognitive load
  useEffect(() => {
    if (cognitiveLoadLevel > 80) {
      setIsMinionViewOpen(false);
    }
    if (cognitiveLoadLevel > 90) {
      setIsOverlayVisible(false);
    }
  }, [cognitiveLoadLevel]);

  // Apply resonance-based styling based on numeric currentResonance
  const getResonanceStyle = useCallback(() => {
    const level = Math.max(0, Math.min(1, currentResonance || 0));

    let phase: 'calm' | 'content' | 'uplifted' | 'intense' | 'turbulent' = 'calm';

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

  // Get minion status summary
  const getStatusSummary = useCallback(() => {
    const statusCounts = MINIONS.reduce(
      (acc, minion) => {
        const status = minionStatus[minion.id];
        acc[status] = (acc[status] || 0) + 1;
        return acc;
      },
      {
        active: 0,
        idle: 0,
        warning: 0,
        error: 0,
      } as Record<MinionStatus, number>,
    );

    if (statusCounts.error)
      return { text: 'Critical issues', color: 'text-red-500' };
    if (statusCounts.warning)
      return { text: 'Needs attention', color: 'text-yellow-500' };
    if (statusCounts.active)
      return { text: 'All systems normal', color: 'text-green-500' };
    return { text: 'Idle', color: 'text-blue-500' };
  }, [minionStatus]);

  const statusSummary = getStatusSummary();

  // Derive a label + percent for detail view
  const deriveResonanceView = () => {
    const level = Math.max(0, Math.min(1, currentResonance || 0));
    let phase: 'calm' | 'content' | 'uplifted' | 'intense' | 'turbulent' = 'calm';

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

  // Fix: compute height class as a string instead of passing an object to cn
  const overlayHeightClass = isMinionViewOpen
    ? 'h-[70vh] max-h-[600px]'
    : 'h-24';

  return (
    <div className="relative">
      {/* Overlay toggle button */}
      <button
        onClick={toggleOverlay}
        aria-label={isOverlayVisible ? 'Hide minions' : 'Show minions'}
        className={cn(
          'fixed bottom-4 right-4 z-50 w-14 h-14 rounded-full flex items-center justify-center',
          'shadow-lg transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-300',
          'transform hover:scale-105 active:scale-95',
          isOverlayVisible ? 'bg-blue-500 text-white' : 'bg-white text-blue-500',
        )}
      >
        <span className="text-2xl">🧩</span>
        <span
          className={cn(
            'absolute -top-1 -right-1 w-5 h-5 rounded-full text-xs flex items-center justify-center',
            statusSummary.color,
            STATUS_COLORS[minionStatus.dogsbodi] || 'bg-gray-300',
          )}
        >
          {MINIONS.length}
        </span>
      </button>

      {/* Minion network overlay */}
      {isOverlayVisible && (
        <div
          className={cn(
            'fixed bottom-20 right-4 z-[100] transition-all duration-500',
            'w-full max-w-sm',
            overlayHeightClass,
          )}
          style={getResonanceStyle()}
          aria-live="polite"
          aria-label="Minion network"
        >
          <div
            className={cn(
              'rounded-2xl border-2 p-4 h-full flex flex-col shadow-lg backdrop-blur-sm',
              'transition-all duration-300 ease-out overflow-hidden',
            )}
          >
            {/* Header */}
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center space-x-3">
                <GentleTitle className="text-lg">Agent Network</GentleTitle>
                <ResonanceIndicator size="small" />
              </div>

              <div className="flex items-center space-x-2">
                <span
                  className={cn(
                    'text-xs px-2 py-1 rounded-full',
                    statusSummary.color,
                    isDyslexic ? 'font-opendyslexic' : 'font-sans',
                  )}
                >
                  {statusSummary.text}
                </span>
                <button
                  onClick={toggleMinionView}
                  aria-label={
                    isMinionViewOpen
                      ? 'Collapse minion view'
                      : 'Expand minion view'
                  }
                  className={cn(
                    'p-1 rounded-full focus:outline-none focus:ring-1 focus:ring-blue-300',
                    'transition-transform hover:scale-110',
                  )}
                >
                  {isMinionViewOpen ? '↘' : '⛶'}
                </button>
                <button
                  onClick={toggleOverlay}
                  aria-label="Close minion network"
                  className={cn(
                    'p-1 rounded-full focus:outline-none focus:ring-1 focus:ring-blue-300',
                    'transition-transform hover:scale-110',
                  )}
                >
                  ×
                </button>
              </div>
            </div>

            {/* Summary view */}
            {!isMinionViewOpen ? (
              <div className="flex-1 grid grid-cols-2 grid-rows-2 gap-3">
                {MINIONS.map(minion => {
                  const status = minionStatus[minion.id];
                  return (
                    <div
                      key={minion.id}
                      className={cn(
                        'rounded-lg p-3 transition-all flex items-center',
                        minion.color,
                        'border border-transparent hover:border-blue-300',
                      )}
                      onClick={() => handleSelectMinion(minion.id)}
                      aria-label={`${minion.name} - ${STATUS_LABELS[status]}`}
                      tabIndex={0}
                    >
                      <div className="relative mr-2">
                        <span className="text-2xl">{minion.icon}</span>
                        <span
                          className={cn(
                            'absolute -top-1 -right-1 w-4 h-4 rounded-full border-2 border-white',
                            STATUS_COLORS[status],
                          )}
                          aria-hidden="true"
                        />
                      </div>
                      <div className="overflow-hidden">
                        <h3
                          className={cn(
                            'font-medium truncate',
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
                    </div>
                  );
                })}
              </div>
            ) : (
              /* Detailed view */
              <div className="flex-1 overflow-y-auto pr-2">
                <div className="space-y-3">
                  {MINIONS.map(minion => {
                    const status = minionStatus[minion.id];
                    const isActive = activeMinion === minion.id;

                    return (
                      <div
                        key={minion.id}
                        className={cn(
                          'rounded-xl p-4 transition-all',
                          minion.color,
                          'border-2',
                          isActive
                            ? 'border-blue-400 shadow-inner'
                            : 'border-transparent',
                        )}
                        onClick={() => handleSelectMinion(minion.id)}
                        aria-label={`${minion.name} details`}
                        tabIndex={0}
                      >
                        <div className="flex items-start">
                          <div className="relative mr-3">
                            <span className="text-3xl">{minion.icon}</span>
                            <span
                              className={cn(
                                'absolute -top-1 -right-1 w-5 h-5 rounded-full border-2 border-white',
                                STATUS_COLORS[status],
                              )}
                              aria-hidden="true"
                            />
                          </div>

                          <div className="flex-1 min-w-0">
                            <div className="flex justify_between items-start">
                              <h3
                                className={cn(
                                  'font-bold text-lg',
                                  isDyslexic
                                    ? 'font-opendyslexic'
                                    : 'font-sans',
                                )}
                              >
                                {minion.name}
                              </h3>
                              <span
                                className={cn(
                                  'text-sm px-2 py-1 rounded-full',
                                  STATUS_COLORS[status],
                                  'text-white font-medium',
                                )}
                              >
                                {STATUS_LABELS[status]}
                              </span>
                            </div>
                            <p
                              className={cn(
                                'text-sm mt-1',
                                isDyslexic ? 'font-opendyslexic' : 'font-sans',
                              )}
                            >
                              {minion.description}
                            </p>

                            {isActive && (
                              <div
                                className={cn(
                                  'mt-3 pt-3 border-t border-gray-300 animate-fadeIn',
                                  isDyslexic
                                    ? 'font-opendyslexic'
                                    : 'font-sans',
                                )}
                              >
                                <div className="text-sm space-y-2">
                                  <div>
                                    <span className="font-semibold">
                                      Soulprint ID:
                                    </span>{' '}
                                    {soulprint
                                      ? `${soulprint.slice(0, 10)}...`
                                      : '—'}
                                  </div>
                                  <div>
                                    <span className="font-semibold">
                                      Resonance:
                                    </span>{' '}
                                    {resonancePhaseLabel} (
                                    {resonanceIntensityPercent}%)
                                  </div>
                                  <div>
                                    <span className="font-semibold">
                                      Cognitive Load:
                                    </span>{' '}
                                    {cognitiveLoadLevel}%
                                  </div>
                                  <div className="flex justify-between text-xs mt-3 opacity-75">
                                    <span>Last updated: Just now</span>
                                    <span>Pantheon Minions v1.2.3</span>
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Footer */}
                <div
                  className={cn(
                    'mt-4 pt-4 border-t border-gray-200 text-xs text-center',
                    isDyslexic ? 'font-opendyslexic' : 'font-sans',
                  )}
                >
                  <p>
                    Minions are background agents ensuring your experience
                    remains calm and protected
                  </p>
                  <p className="mt-1 opacity-75">Pantheon Ecosystem v2.8</p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Minions;
