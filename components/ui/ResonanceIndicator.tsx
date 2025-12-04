'use client';

// components/ui/ResonanceIndicator.tsx
import React, {
  useState,
  useEffect,
  useRef,
  useCallback,
} from 'react';
import { useDyslexiaFont } from '@/hooks/accessibility';
import { useSpeechInput } from '@/hooks/voice';
import { FiInfo } from 'react-icons/fi';

interface ResonanceIndicatorProps {
  size?: 'small' | 'medium' | 'large' | 'compact';
  showValue?: boolean;
  cognitiveThreshold?: number;
  resonanceFloor?: number;
  emotionalAnchor?: 'calm' | 'balanced' | 'energetic';
  enableVoiceExplain?: boolean;

  /**
   * Optional runtime inputs – if not provided, the indicator
   * will still render with safe defaults.
   */
  resonanceLevel?: number; // 0–100
  emotionalState?: string;
  cognitiveLoad?: number; // 0–100
}

const SOULPRINT_SAFE = 'safe';

const ResonanceIndicator: React.FC<ResonanceIndicatorProps> = ({
  size = 'medium',
  showValue = true,
  cognitiveThreshold = 75,
  resonanceFloor = 20,
  emotionalAnchor = 'balanced',
  enableVoiceExplain = true,
  resonanceLevel,
  emotionalState,
  cognitiveLoad,
}) => {
  const { dyslexiaFontEnabled } = useDyslexiaFont();
  const { startListening, isListening } = useSpeechInput();

  const [isExplaining, setIsExplaining] = useState(false);
  const [isListeningForExplain, setIsListeningForExplain] = useState(false);
  const explanationTimeout = useRef<NodeJS.Timeout | null>(null);

  // Size definitions
  const sizeDefinitions = {
    small: { diameter: 36, stroke: 4, fontSize: '0.65rem' },
    medium: { diameter: 48, stroke: 5, fontSize: '0.75rem' },
    large: { diameter: 64, stroke: 6, fontSize: '0.85rem' },
    compact: { diameter: 20, stroke: 3, fontSize: '0' },
  } as const;

  const { diameter, stroke, fontSize } = sizeDefinitions[size];
  const radius = (diameter - stroke) / 2;
  const circumference = 2 * Math.PI * radius;

  const effectiveResonance = Math.min(
    100,
    Math.max(0, resonanceLevel ?? 0),
  );
  const effectiveCognitiveLoad = Math.min(
    100,
    Math.max(0, cognitiveLoad ?? 0),
  );

  const strokeDashoffset =
    circumference - (effectiveResonance / 100) * circumference;

  // Determine resonance color
  const getResonanceColor = useCallback((): string => {
    if (effectiveResonance < 33) return '#ef4444'; // Red
    if (effectiveResonance < 66) return '#f59e0b'; // Amber
    return '#10b981'; // Emerald
  }, [effectiveResonance]);

  // Determine resonance description
  const getResonanceDescription = useCallback((): string => {
    if (effectiveResonance < 20) return 'Low Resonance';
    if (effectiveResonance < 40) return 'Developing Harmony';
    if (effectiveResonance < 60) return 'Moderate Alignment';
    if (effectiveResonance < 80) return 'Strong Connection';
    return 'Deep Harmony';
  }, [effectiveResonance]);

  // Handle resonance explanation (UI-only for now)
  const handleExplainResonance = useCallback(() => {
    if (effectiveCognitiveLoad > 85) return;

    setIsExplaining(true);

    if (explanationTimeout.current) {
      clearTimeout(explanationTimeout.current);
    }

    explanationTimeout.current = setTimeout(() => {
      setIsExplaining(false);
    }, effectiveCognitiveLoad > 70 ? 7000 : 5000);
  }, [effectiveCognitiveLoad]);

  // Handle voice listening for explanation
  const handleStartListening = useCallback(() => {
    if (!enableVoiceExplain) return;
    if (effectiveCognitiveLoad > 85) return;

    setIsListeningForExplain(true);
    startListening();
  }, [enableVoiceExplain, effectiveCognitiveLoad, startListening]);

  // Handle speech recognition results – when listening stops,
  // trigger the explanation once.
  useEffect(() => {
    if (isListeningForExplain && !isListening) {
      setIsListeningForExplain(false);
      handleExplainResonance();
    }
  }, [isListening, isListeningForExplain, handleExplainResonance]);

  // Cleanup explanation timeout on unmount
  useEffect(() => {
    return () => {
      if (explanationTimeout.current) {
        clearTimeout(explanationTimeout.current);
      }
    };
  }, []);

  // Skip rendering if resonance is too low
  if (effectiveResonance < resonanceFloor) {
    return null;
  }

  // Simplify when cognitive load is high
  const shouldSimplify = effectiveCognitiveLoad > cognitiveThreshold;
  const showText = showValue && !shouldSimplify && size !== 'compact';

  const containerClasses = [
    'relative inline-flex items-center justify-center rounded-full transition-all duration-700 ease-out',
    size !== 'compact' ? 'shadow-sm bg-white/60 backdrop-blur-sm' : '',
    effectiveCognitiveLoad > 80 ? 'opacity-80' : '',
    dyslexiaFontEnabled ? 'font-dyslexia' : 'font-sans',
  ]
    .filter(Boolean)
    .join(' ');

  const ariaLabelParts = [
    `Resonance level: ${Math.round(effectiveResonance)}%`,
    getResonanceDescription(),
    emotionalState ? `Mood: ${emotionalState}` : undefined,
    emotionalAnchor ? `Anchor: ${emotionalAnchor}` : undefined,
  ].filter(Boolean);

  return (
    <div
      className={containerClasses}
      data-soulprint={SOULPRINT_SAFE}
      aria-label={ariaLabelParts.join(' - ')}
    >
      <svg
        width={diameter}
        height={diameter}
        viewBox={`0 0 ${diameter} ${diameter}`}
        className="transform -rotate-90"
      >
        {/* Background circle */}
        <circle
          cx={diameter / 2}
          cy={diameter / 2}
          r={radius}
          fill="none"
          stroke="#e5e7eb"
          strokeWidth={stroke}
          strokeOpacity={0.3}
        />

        {/* Progress circle */}
        <circle
          cx={diameter / 2}
          cy={diameter / 2}
          r={radius}
          fill="none"
          stroke={getResonanceColor()}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeOpacity={effectiveCognitiveLoad > 80 ? 0.8 : 1}
          style={{
            transition: 'stroke-dashoffset 0.8s ease-out, stroke 0.8s ease-out',
          }}
        />
      </svg>

      {/* Central text */}
      {showText && (
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
          <span
            className="font-semibold leading-none"
            style={{ fontSize }}
          >
            {Math.round(effectiveResonance)}
          </span>
          <span className="text-[0.6rem] leading-tight opacity-80 mt-0.5 px-1">
            {getResonanceDescription()}
          </span>
        </div>
      )}

      {/* Explanation bubble */}
      {isExplaining && !shouldSimplify && size !== 'compact' && (
        <div className="absolute left-1/2 -bottom-10 -translate-x-1/2 w-56 max-w-xs">
          <div className="rounded-md bg-white shadow-md border border-slate-200 px-2 py-1.5 text-[0.7rem] leading-snug">
            <p>
              This ring reflects how well your current interaction is
              emotionally aligned. Higher resonance usually means clearer
              focus, calmer pacing, and more stable responses.
            </p>
          </div>
        </div>
      )}

      {/* Voice explanation trigger */}
      {enableVoiceExplain && !shouldSimplify && size !== 'compact' && (
        <div className="absolute -bottom-1 -right-1">
          <button
            type="button"
            onClick={handleStartListening}
            aria-label="Explain resonance"
            className={`p-0.5 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-300 focus:ring-opacity-60 ${
              effectiveCognitiveLoad > 85
                ? 'opacity-40 cursor-not-allowed'
                : 'hover:bg-blue-100 hover:bg-opacity-60'
            }`}
            disabled={effectiveCognitiveLoad > 85}
          >
            <FiInfo className="text-blue-500" size={12} />
          </button>
        </div>
      )}

      {/* Voice listening indicator */}
      {isListeningForExplain && !isExplaining && (
        <div className="absolute -top-1 -right-1">
          <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
        </div>
      )}
    </div>
  );
};

export default ResonanceIndicator;
