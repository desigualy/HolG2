// components/Mapseer/MapseerToggle.tsx
'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useEmotionalResonanceContext } from '@/context/EmotionalResonanceContext';
import { useVoiceContext } from '@/context/VoiceContext';
import { useDyslexiaFont } from '@/hooks/accessibility/useDyslexiaFont';
import { cn } from '@/lib/utils/cn';
import GentleTitle from '../ui/GentleTitle';
import ResonanceIndicator from '../ui/ResonanceIndicator';
import { useCognitiveLoad } from '@/hooks/cognitive/useCognitiveLoad';

interface MapseerToggleProps {
  initialMode?: 'map' | 'emotion';
  onModeChange?: (mode: 'map' | 'emotion') => void;
  disabled?: boolean;
}

const MapseerToggle: React.FC<MapseerToggleProps> = ({
  initialMode = 'map',
  onModeChange,
  disabled = false,
}) => {
  const [activeMode, setActiveMode] = useState<'map' | 'emotion'>(initialMode);

  // Use the hook; cast to any so we’re not fighting TS over context shape
  const resonanceContext = useEmotionalResonanceContext() as any;
  const currentResonance: number =
    typeof resonanceContext?.currentResonance === 'number'
      ? resonanceContext.currentResonance
      : 0.5;

  const { isVoiceActive, registerVoiceCommand, unregisterVoiceCommand } =
    useVoiceContext();
  const { isDyslexic } = useDyslexiaFont();
  const { cognitiveLoadLevel } = useCognitiveLoad();

  // Handle mode change with emotional resonance awareness
  const handleModeChange = useCallback(
    (mode: 'map' | 'emotion') => {
      if (disabled) return;

      setActiveMode(mode);
      onModeChange?.(mode);

      // Apply resonance-based transition effects
      const level = Math.max(0, Math.min(1, currentResonance || 0));
      const isCalmPhase = level < 0.25;

      if (mode === 'emotion' && isCalmPhase) {
        document.documentElement.style.setProperty(
          '--transition-duration',
          '700ms',
        );
      } else {
        document.documentElement.style.setProperty(
          '--transition-duration',
          '300ms',
        );
      }
    },
    [disabled, onModeChange, currentResonance],
  );

  // Register voice commands
  useEffect(() => {
    if (!isVoiceActive) return;

    const commands: Record<string, () => void> = {
      'show map': () => handleModeChange('map'),
      'show emotion': () => handleModeChange('emotion'),
      'switch mode': () =>
        handleModeChange(activeMode === 'map' ? 'emotion' : 'map'),
      // Alias phrases for Carter / Cart-Elle
      carter: () => handleModeChange('map'),
      'cart-elle': () => handleModeChange('emotion'),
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
    handleModeChange,
    activeMode,
    registerVoiceCommand,
    unregisterVoiceCommand,
  ]);

  // Adjust for cognitive load
  useEffect(() => {
    if (cognitiveLoadLevel > 70 && activeMode === 'emotion') {
      handleModeChange('map');
    }
  }, [cognitiveLoadLevel, activeMode, handleModeChange]);

  // Derive a label + percent for resonance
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

  // Oracle resonance effect integration – map numeric level -> color class
  const getResonanceColor = useCallback(() => {
    const level = Math.max(0, Math.min(1, currentResonance || 0));
    let phase: 'calm' | 'content' | 'uplifted' | 'intense' | 'turbulent' =
      'calm';

    if (level < 0.25) phase = 'calm';
    else if (level < 0.5) phase = 'content';
    else if (level < 0.7) phase = 'uplifted';
    else if (level < 0.9) phase = 'intense';
    else phase = 'turbulent';

    const baseColors: Record<typeof phase, string> = {
      calm: 'bg-blue-200',
      content: 'bg-green-200',
      uplifted: 'bg-yellow-200',
      intense: 'bg-orange-200',
      turbulent: 'bg-red-200',
    };

    return baseColors[phase];
  }, [currentResonance]);

  const getButtonClass = (mode: 'map' | 'emotion') => {
    const base =
      'py-3 px-6 rounded-xl transition-all duration-[--transition-duration] border-2 ' +
      'focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-opacity-50 ' +
      'transform hover:scale-105 active:scale-95';

    let dynamic = '';

    if (activeMode !== mode) dynamic += ' border-transparent';
    if (activeMode === mode) dynamic += ' border-blue-500 shadow-gentle';
    if (disabled) dynamic += ' opacity-70 cursor-not-allowed';
    if (isDyslexic) dynamic += ' font-opendyslexic';

    dynamic +=
      activeMode === mode
        ? ' bg-white bg-opacity-90'
        : ' bg-gray-100 bg-opacity-60';

    return cn(base, dynamic);
  };

  return (
    <div
      className="relative p-4 rounded-2xl bg-clip-padding backdrop-filter backdrop-blur-sm"
      style={{ backgroundColor: 'rgba(245, 248, 250, 0.85)' }}
      aria-live="polite"
      aria-label="Map view mode toggle"
    >
      <div className="flex flex-col space-y-3">
        <div className="flex items-center justify-between">
          <GentleTitle className="text-lg">Map View Mode</GentleTitle>
          <ResonanceIndicator />
        </div>

        <div className="flex space-x-4">
          <button
            id="carter-mode"
            aria-labelledby="carter-label"
            aria-pressed={activeMode === 'map'}
            onClick={() => handleModeChange('map')}
            className={getButtonClass('map')}
            disabled={disabled}
          >
            <span id="carter-label" className="flex items-center">
              <span className="mr-2" aria-hidden="true">
                🗺️
              </span>
              <span>Carter</span>
            </span>
          </button>

          <button
            id="cart-elle-mode"
            aria-labelledby="cart-elle-label"
            aria-pressed={activeMode === 'emotion'}
            onClick={() => handleModeChange('emotion')}
            className={cn(
              getButtonClass('emotion'),
              // resonance-tinted background for Cart-Elle
              getResonanceColor(),
            )}
            disabled={disabled || cognitiveLoadLevel > 70}
          >
            <span id="cart-elle-label" className="flex items-center">
              <span className="mr-2" aria-hidden="true">
                🌫️
              </span>
              <span>Cart-Elle</span>
            </span>
          </button>
        </div>

        <p
          className={cn(
            'text-sm transition-opacity duration-500',
            activeMode === 'emotion' ? 'opacity-100' : 'opacity-60',
            isDyslexic ? 'font-opendyslexic' : 'font-sans',
          )}
        >
          {activeMode === 'map'
            ? 'Showing geographical view'
            : 'Showing emotional resonance overlay'}
        </p>

        {/* Optional debug / status line – still lightweight */}
        <p
          className={cn(
            'text-xs mt-1 opacity-70',
            isDyslexic ? 'font-opendyslexic' : 'font-sans',
          )}
        >
          Resonance: {resonancePhaseLabel} ({resonanceIntensityPercent}%) · Load:{' '}
          {cognitiveLoadLevel}%
        </p>
      </div>

      {/* Oracle Resonance Pulse Effect */}
      {activeMode === 'emotion' && (
        <div
          className="absolute inset-0 rounded-2xl pointer-events-none"
          style={{
            boxShadow:
              resonancePhaseLabel === 'calm'
                ? '0 0 0 2px rgba(100, 200, 255, 0.7)'
                : resonancePhaseLabel === 'turbulent'
                ? '0 0 0 2px rgba(255, 100, 100, 0.5)'
                : '0 0 0 2px rgba(255, 220, 100, 0.5)',
            animation: 'pulse 3s infinite',
            zIndex: -1,
          }}
        />
      )}
    </div>
  );
};

export default MapseerToggle;
