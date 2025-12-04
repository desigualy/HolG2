'use client';

import React, {
  useState,
  useEffect,
  useCallback,
  useContext,
} from 'react';
import { useEmotionalResonanceContext } from '@/context/EmotionalResonanceContext';
import { VoiceContext } from '@/context/VoiceContext';
import { useCognitiveLoad } from '@/hooks/cognitive/useCognitiveLoad';
import { useMaplingSummon } from '@/hooks/agents/useMaplingSummon';
import GentleTitle from '@/components/ui/GentleTitle';
import ResonanceIndicator from '@/components/ui/ResonanceIndicator';
import { EmotionalCard } from '@/components/ui';
import { generateLyricalMetadata } from '@/lib/emotional/lyricalGenerator';
import { PulseOverlay } from '@/components/agents/CartElleStyles.client';
import { applyDyslexiaStyles } from '@/lib/accessibility/applyDyslexiaStyles';

// Local version of the atmospheric forecast shape used here
interface AtmosphericForecast {
  emotionalIntensity: number;
  lyrical: string;
  resonanceScore: number;
  emotionalDensity: string;
  atmosphericForecast: string;
}

interface CartElleProps {
  location: {
    name: string;
    coordinates: [number, number];
    resonanceScore: number;
  };
  onEmotionalShift?: (shift: number) => void;
  onMaplingSummon?: (reason: string) => void;
  currentMood?: 'calm' | 'energetic' | 'contemplative' | 'social';
}

const MOOD_SCALING_THRESHOLD = 0.7;
const PULSE_INTERVALS = {
  calm: 5000,
  energetic: 2000,
  contemplative: 8000,
  social: 4000,
} as const;

// Voice command registration stubs (real implementation lives in the voice SDK layer)
const registerVoiceCommands = (handler: (cmd: string) => void) => {
  // hook into actual voice SDK here
  void handler;
};

const unregisterVoiceCommands = () => {
  // unhook from voice SDK
};

export const CartElle: React.FC<CartElleProps> = ({
  location,
  onEmotionalShift, // currently not used, but kept for future emotional routing
  onMaplingSummon,
  currentMood = 'calm',
}) => {
  // Emotional resonance – cast to any so we can keep using resonanceVector
  const { resonanceVector } = useEmotionalResonanceContext() as any;

  // Voice context – don’t assume it’s always present
  const voice = useContext(VoiceContext);
  const isVoiceActive = voice?.isVoiceActive ?? false;

  const { cognitiveLoad } = useCognitiveLoad();
  const { summonMaplings } = useMaplingSummon();

  const [atmosphere, setAtmosphere] =
    useState<AtmosphericForecast | null>(null);
  const [lyricalMetadata, setLyricalMetadata] = useState<string>('');
  const [pulsePhase, setPulsePhase] = useState<number>(0);
  const [requiresScaling, setRequiresScaling] =
    useState<boolean>(false);

  // Generate atmospheric forecast
  useEffect(() => {
    let cancelled = false;

    const generateAtmosphere = async () => {
      try {
        const forecast = (await generateLyricalMetadata(
          location.coordinates,
          resonanceVector,
          currentMood,
        )) as AtmosphericForecast;

        if (cancelled) return;

        setAtmosphere(forecast);
        setLyricalMetadata(forecast.lyrical);

        const scalingNeeded =
          forecast.emotionalIntensity > MOOD_SCALING_THRESHOLD;
        setRequiresScaling(scalingNeeded);

        if (scalingNeeded && onMaplingSummon) {
          onMaplingSummon(
            `intensity-${forecast.emotionalIntensity}`,
          );
        }

        // Optional: surface shift magnitude to parent if they care
        if (onEmotionalShift) {
          onEmotionalShift(
            forecast.emotionalIntensity - location.resonanceScore,
          );
        }
      } catch (error) {
        console.error('CartElle resonance failure', error);
        if (cancelled) return;
        setAtmosphere({
          emotionalIntensity: 0.4,
          lyrical: 'The air here whispers gently…',
          resonanceScore: location.resonanceScore,
          emotionalDensity: 'light',
          atmosphericForecast: 'stable',
        });
        setLyricalMetadata('The air here whispers gently…');
      }
    };

    generateAtmosphere();

    return () => {
      cancelled = true;
    };
  }, [
    location,
    resonanceVector,
    currentMood,
    onMaplingSummon,
    onEmotionalShift,
  ]);

  // Pulse animation handler
  useEffect(() => {
    const interval = PULSE_INTERVALS[currentMood];
    const pulseInterval = window.setInterval(() => {
      setPulsePhase(prev => (prev + 1) % 4);
    }, interval);

    return () => window.clearInterval(pulseInterval);
  }, [currentMood]);

  // Handle mood scaling requests
  const handleMoodScaling = useCallback(() => {
    if (!requiresScaling) return;

    summonMaplings('user-requested', location.coordinates);
    setRequiresScaling(false);
  }, [requiresScaling, summonMaplings, location.coordinates]);

  // Apply dyslexia-friendly styles when needed
  useEffect(() => {
    return applyDyslexiaStyles(cognitiveLoad > 60);
  }, [cognitiveLoad]);

  // Voice command integration
  useEffect(() => {
    if (!isVoiceActive) return;

    const handleVoiceCommand = (command: string) => {
      const lower = command.toLowerCase();

      if (lower.includes('describe atmosphere')) {
        // hook into TTS pipeline and speak lyricalMetadata
        // e.g., voice?.speak(lyricalMetadata);
      }

      if (lower.includes('scale mood')) {
        handleMoodScaling();
      }
    };

    registerVoiceCommands(handleVoiceCommand);

    return () => {
      unregisterVoiceCommands();
    };
  }, [isVoiceActive, handleMoodScaling, lyricalMetadata]);

  if (!atmosphere) {
    return (
      <div className="cartelle-loading">
        {/* Prop type for ResonanceIndicator may not use `state`; cast props to any */}
        <ResonanceIndicator
          {...({ state: 'calibrating' } as any)}
        />
        <p>Feeling the atmosphere...</p>
      </div>
    );
  }

  return (
    <PulseOverlay
      phase={pulsePhase}
      mood={currentMood}
      aria-live="polite"
      aria-atomic="true"
    >
      {/* EmotionalCard: treat as a visual container, no extra props */}
      <EmotionalCard>
        <GentleTitle>Emotional Atmosphere</GentleTitle>

        <div className="cartelle-metadata">
          <p>{lyricalMetadata}</p>

          <div className="atmospheric-details">
            <span>
              Resonance: {atmosphere.resonanceScore.toFixed(2)}
            </span>
            <span>Density: {atmosphere.emotionalDensity}</span>
            <span>Forecast: {atmosphere.atmosphericForecast}</span>
            <span>
              Intensity:{' '}
              {atmosphere.emotionalIntensity.toFixed(2)}
            </span>
          </div>
        </div>

        {requiresScaling && (
          <button
            onClick={handleMoodScaling}
            className="mapling-trigger"
            aria-label="Adjust mood intensity"
          >
            Soften atmosphere
          </button>
        )}
      </EmotionalCard>
    </PulseOverlay>
  );
};

export default CartElle;
