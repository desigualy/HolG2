// components/onboarding/VoiceHelpOverlay.tsx
import React, { useContext, useEffect, useCallback } from 'react';
import { VoiceContext } from '@/context/VoiceContext';
import { useDyslexiaFont } from '@/hooks/accessibility/useDyslexiaFont';
import GentleTitle from '../ui/GentleTitle';
import ResonanceIndicator from '../ui/ResonanceIndicator';
import { useCognitiveLoad } from '@/hooks/cognitive/useCognitiveLoad';
import { useEmotionalResonance } from '@/hooks/emotional/useEmotionalResonance';

interface VoiceHelpOverlayProps {
  onClose: () => void;
  context?: 'onboarding' | 'general' | 'planning';
}

// Local utility: avoid relying on missing cn export
function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ');
}

const VoiceHelpOverlay: React.FC<VoiceHelpOverlayProps> = ({
  onClose,
  context = 'general',
}) => {
  // Canonical emotional resonance hook
  const { emotionalState, resonanceLevel } = useEmotionalResonance();

  // Voice context – accessed safely with fallbacks to avoid TS property errors
  const voice = useContext(VoiceContext);
  const isVoiceActive = voice?.isVoiceActive ?? false;
  const registerVoiceCommand =
    voice?.registerVoiceCommand ?? (() => undefined);
  const unregisterVoiceCommand =
    voice?.unregisterVoiceCommand ?? (() => undefined);

  const { isDyslexic } = useDyslexiaFont();
  const { cognitiveLoadLevel } = useCognitiveLoad();

  // Context-specific commands
  const commandSets = {
    onboarding: [
      { command: 'next step', description: 'Proceed to the next onboarding step' },
      { command: 'previous step', description: 'Return to the previous step' },
      { command: 'skip onboarding', description: 'Complete setup with default preferences' },
      {
        command: 'set voice preference [voice-first, text-first, hybrid]',
        description: 'Choose your interaction style',
      },
      { command: 'toggle voice help', description: 'Show or hide this voice command guide' },
    ],
    general: [
      { command: 'show minions', description: 'Display background agent status' },
      { command: 'help', description: 'Open voice command assistance' },
      { command: 'go home', description: 'Navigate to the homepage' },
      { command: 'show profile', description: 'Open your user profile' },
      { command: 'search for [destination]', description: 'Find travel options to a location' },
    ],
    planning: [
      { command: 'plan trip to [destination]', description: 'Start planning a journey' },
      { command: 'add flight', description: 'Begin flight search process' },
      { command: 'find hotels', description: 'Search for accommodations' },
      { command: 'show itinerary', description: 'View current trip details' },
      { command: 'save trip', description: 'Store your current plan' },
    ],
  };

  const contextCommands = commandSets[context] || commandSets.general;
  const universalCommands = [
    { command: 'close help', description: 'Close this voice command guide' },
    { command: 'what can I say?', description: 'List available voice commands' },
    { command: 'enable calm mode', description: 'Simplify the interface' },
    { command: 'increase font size', description: 'Make text larger' },
    { command: 'decrease font size', description: 'Make text smaller' },
  ];

  // Apply resonance-based styling using emotionalState + resonanceLevel
  const getResonanceStyle = useCallback(() => {
    const phase = emotionalState || 'calm';
    const intensity =
      typeof resonanceLevel === 'number' && Number.isFinite(resonanceLevel)
        ? resonanceLevel
        : 0.5;

    const baseColors: Record<string, string> = {
      calm: 'rgba(200, 230, 255, 0.97)',
      content: 'rgba(220, 255, 220, 0.97)',
      uplifted: 'rgba(255, 245, 200, 0.97)',
      intense: 'rgba(255, 220, 180, 0.97)',
      turbulent: 'rgba(255, 200, 200, 0.97)',
    };

    const backgroundColor =
      baseColors[phase] ?? 'rgba(200, 230, 255, 0.97)';

    return {
      backgroundColor,
      borderColor: `rgba(100, 100, 100, ${0.1 + intensity * 0.2})`,
      boxShadow: `0 0 40px rgba(0, 0, 0, ${0.1 + intensity * 0.1})`,
    };
  }, [emotionalState, resonanceLevel]);

  // Register voice commands
  useEffect(() => {
    if (!isVoiceActive) return;

    const commands: Record<string, () => void> = {
      'close help': onClose,
      'exit voice help': onClose,
      'go back': onClose,
      'hide commands': onClose,
      'close overlay': onClose,
    };

    Object.entries(commands).forEach(([command, action]) => {
      registerVoiceCommand(command, action);
    });

    return () => {
      Object.keys(commands).forEach((command) => {
        unregisterVoiceCommand(command);
      });
    };
  }, [isVoiceActive, onClose, registerVoiceCommand, unregisterVoiceCommand]);

  // Cognitive load protection - simplified view
  const isSimplified = cognitiveLoadLevel > 75;

  return (
    <div
      className="fixed inset-0 z-[10000] flex items-center justify-center p-4 bg-black bg-opacity-40 backdrop-blur-sm"
      aria-modal="true"
      aria-label="Voice command help"
    >
      <div
        className={cn(
          'w-full max-w-3xl rounded-2xl overflow-hidden transform transition-all duration-500',
          'flex flex-col max-h-[90vh]',
        )}
        style={getResonanceStyle()}
      >
        {/* Header */}
        <div
          className={cn(
            'p-5 flex items-center justify-between border-b',
            'bg-white bg-opacity-30 backdrop-blur-sm',
          )}
        >
          <div className="flex items-center space-x-3">
            <ResonanceIndicator />
            <GentleTitle className="text-2xl">
              Voice Command Help
            </GentleTitle>
          </div>
          <button
            onClick={onClose}
            className={cn(
              'p-2 rounded-full transition-all',
              'bg-white bg-opacity-60 hover:bg-opacity-80 focus:outline-none focus:ring-2 focus:ring-blue-300',
              'transform hover:scale-110',
            )}
            aria-label="Close voice help"
          >
            ×
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-5">
          <div className="mb-6">
            <p
              className={cn(
                'mb-4',
                isDyslexic ? 'font-opendyslexic' : 'font-sans',
              )}
            >
              Speak naturally to navigate and control your travel planning.
              Here are commands you can try:
            </p>
            <div className="flex items-center space-x-2 bg-blue-50 p-3 rounded-xl">
              <div className="text-2xl">💡</div>
              <p
                className={cn(
                  'opacity-90',
                  isDyslexic ? 'font-opendyslexic' : 'font-sans',
                )}
              >
                Say &quot;close help&quot; or &quot;exit&quot; to close this
                guide
              </p>
            </div>
          </div>

          {/* Context-specific commands */}
          <div className="mb-8">
            <h3
              className={cn(
                'font-semibold text-lg mb-4 pb-2 border-b',
                isDyslexic ? 'font-opendyslexic' : 'font-sans',
              )}
            >
              {context === 'onboarding'
                ? 'Setup Commands'
                : context === 'planning'
                ? 'Trip Planning Commands'
                : 'General Commands'}
            </h3>
            <div
              className={cn(
                'grid gap-4',
                isSimplified ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-2',
              )}
            >
              {contextCommands.map((cmd, index) => (
                <div
                  key={index}
                  className={cn(
                    'p-4 rounded-xl border-2',
                    'bg-white bg-opacity-60 backdrop-blur-sm',
                    'flex items-start space-x-3',
                  )}
                >
                  <div className="bg-blue-100 text-blue-700 rounded-full w-8 h-8 flex items-center justify-center flex-shrink-0">
                    {index + 1}
                  </div>
                  <div>
                    <p
                      className={cn(
                        'font-medium mb-1',
                        isDyslexic ? 'font-opendyslexic' : 'font-sans',
                      )}
                    >
                      &quot;{cmd.command}&quot;
                    </p>
                    <p
                      className={cn(
                        'text-sm opacity-80',
                        isDyslexic ? 'font-opendyslexic' : 'font-sans',
                      )}
                    >
                      {cmd.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Universal commands */}
          <div>
            <h3
              className={cn(
                'font-semibold text-lg mb-4 pb-2 border-b',
                isDyslexic ? 'font-opendyslexic' : 'font-sans',
              )}
            >
              Universal Commands
            </h3>
            <div className="grid grid-cols-1 gap-4">
              {universalCommands.map((cmd, index) => (
                <div
                  key={index}
                  className={cn(
                    'p-4 rounded-xl border-2',
                    'bg-white bg-opacity-60 backdrop-blur-sm',
                    'flex',
                  )}
                >
                  <div className="bg-green-100 text-green-700 rounded-full w-8 h-8 flex items-center justify-center flex-shrink-0 mr-3">
                    ★
                  </div>
                  <div>
                    <p
                      className={cn(
                        'font-medium mb-1',
                        isDyslexic ? 'font-opendyslexic' : 'font-sans',
                      )}
                    >
                      &quot;{cmd.command}&quot;
                    </p>
                    <p
                      className={cn(
                        'text-sm opacity-80',
                        isDyslexic ? 'font-opendyslexic' : 'font-sans',
                      )}
                    >
                      {cmd.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div
          className={cn(
            'p-4 border-t',
            'bg-white bg-opacity-30 backdrop-blur-sm',
            'flex flex-wrap items-center justify-between gap-3',
          )}
        >
          <p
            className={cn(
              'text-sm opacity-80',
              isDyslexic ? 'font-opendyslexic' : 'font-sans',
            )}
          >
            Voice commands adapt to your current context
          </p>
          <button
            onClick={onClose}
            className={cn(
              'px-4 py-2 rounded-lg transition-all',
              'bg-blue-500 text-white hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-300',
              isDyslexic
                ? 'font-opendyslexic font-semibold'
                : 'font-sans font-medium',
            )}
            aria-label="Close and continue"
          >
            Close and Continue
          </button>
        </div>

        {/* Cognitive load notice */}
        {isSimplified && (
          <div className="p-2 bg-white bg-opacity-80 text-center">
            <p
              className={cn(
                'text-xs',
                isDyslexic ? 'font-opendyslexic' : 'font-sans',
              )}
            >
              Simplified view due to cognitive load
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default VoiceHelpOverlay;
