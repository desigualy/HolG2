'use client';

import React, { useMemo, useCallback, useEffect, useState } from 'react';
import { useEmotionalResonance } from '@/hooks/emotional/useEmotionalResonance';
import { useCognitiveLoad } from '@/hooks/cognitive/useCognitiveLoad';
import { useVoiceProcessing } from '@/hooks/voice/useVoiceProcessing';
import { EmotionalCard } from '@/components/ui/EmotionalCard';
import ResonanceIndicator from '@/components/ui/ResonanceIndicator';
import PriceTrendTag from '@/components/deals/PriceTrendTag';
import { clamp } from '@/utils/math';
import type { PricePrediction, ResonanceVector } from '@/types/emotional';

interface PriceOracleProps {
  basePrice: number;
  currency?: string;
  location?: string;
  dateRange?: { start: string; end: string };
  predictionHorizon?: number; // days
  emotionalContext?: ResonanceVector;
  onPriceChange?: (prediction: PricePrediction) => void;
  cognitiveLoadThreshold?: number;
  voiceEnabled?: boolean;
  className?: string;
}

interface OracleState {
  currentPrice: number;
  predictedPrice: number;
  confidence: number;
  trend: 'rising' | 'falling' | 'stable' | 'volatile';
  resonanceStability: number;
  lastUpdated: number;
}

export const PriceOracle: React.FC<PriceOracleProps> = ({
  basePrice,
  currency = 'USD',
  location = 'global',
  dateRange,
  predictionHorizon = 30,
  emotionalContext,
  onPriceChange,
  cognitiveLoadThreshold = 0.7,
  voiceEnabled = true,
  className = '',
}) => {
  // Emotional resonance integration
  const {
    currentResonance,
    resonanceLevel,
    emotionalState,
  } = useEmotionalResonance();

  const { cognitiveLoad, setCognitiveLoad } = useCognitiveLoad();
  const { isVoiceActive } = useVoiceProcessing();

  // Oracle state management
  const [oracleState, setOracleState] = useState<OracleState>({
    currentPrice: basePrice,
    predictedPrice: basePrice,
    confidence: 0.5,
    trend: 'stable',
    resonanceStability: typeof resonanceLevel === 'number' ? resonanceLevel : 0.5,
    lastUpdated: Date.now(),
  });

  const [isCalculating, setIsCalculating] = useState(false);
  const [predictionError, setPredictionError] = useState<string | null>(null);

  // Calculate price prediction with emotional resonance
  const calculatePricePrediction = useCallback(async (): Promise<PricePrediction> => {
    setIsCalculating(true);
    setPredictionError(null);

    try {
      const emotionalFactor = emotionalContext
        ? emotionalContext.reduce((sum: number, val: number) => sum + val, 0) /
          emotionalContext.length
        : 0.5;

      // Price volatility based on emotional "stability" from resonance level
      const numericResonance =
        typeof resonanceLevel === 'number' ? resonanceLevel : Number(resonanceLevel as any) || 0.5;

      const stabilityFactor = clamp(numericResonance, 0.1, 0.9);
      const volatility = (1 - stabilityFactor) * 0.3;

      // Calculate prediction with emotional influence
      const baseVariation = Math.random() * 0.2 - 0.1; // -10% to +10%
      const emotionalVariation = (emotionalFactor - 0.5) * 0.15;
      const totalVariation = baseVariation + emotionalVariation;

      const predictedPrice = basePrice * (1 + totalVariation);
      const confidence = clamp(
        stabilityFactor - Math.abs(emotionalVariation),
        0.1,
        0.95,
      );

      // Determine trend
      let trend: OracleState['trend'] = 'stable';
      if (totalVariation > 0.05) trend = 'rising';
      else if (totalVariation < -0.05) trend = 'falling';
      else if (volatility > 0.15) trend = 'volatile';

      const timestamp = Date.now();

      const prediction: PricePrediction = {
        current: basePrice,
        predicted: predictedPrice,
        confidence,
        trend,
        volatility,
        emotionalInfluence: emotionalFactor,
        timestamp,
        resonanceVector: currentResonance,
        metadata: {
          location,
          currency,
          predictionHorizon,
          cognitiveLoad: cognitiveLoad.current,
        },
      };

      return prediction;
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'Prediction failed';
      setPredictionError(errorMessage);
      throw new Error(`Oracle resonance disrupted: ${errorMessage}`);
    } finally {
      setIsCalculating(false);
    }
  }, [
    basePrice,
    currency,
    location,
    predictionHorizon,
    emotionalContext,
    resonanceLevel,
    currentResonance,
    cognitiveLoad,
  ]);

  // Update prediction when dependencies change
  useEffect(() => {
    let mounted = true;

    const updatePrediction = async () => {
      try {
        const prediction = await calculatePricePrediction();
        if (mounted) {
          setOracleState({
            currentPrice: prediction.current,
            predictedPrice: prediction.predicted,
            confidence: prediction.confidence,
            trend: prediction.trend,
            resonanceStability:
              typeof resonanceLevel === 'number'
                ? resonanceLevel
                : Number(resonanceLevel as any) || 0.5,
            lastUpdated: prediction.timestamp,
          });

          onPriceChange?.(prediction);
        }
      } catch (error) {
        console.error('PriceOracle prediction error:', error);
      }
    };

    updatePrediction();

    return () => {
      mounted = false;
    };
  }, [
    basePrice,
    currency,
    location,
    calculatePricePrediction,
    onPriceChange,
    resonanceLevel,
  ]);

  // Monitor cognitive load
  useEffect(() => {
    const complexityScore =
      (predictionError ? 0.2 : 0) +
      (oracleState.trend === 'volatile' ? 0.15 : 0) +
      (1 - oracleState.confidence) * 0.3;

    setCognitiveLoad(complexityScore);
  }, [predictionError, oracleState.trend, oracleState.confidence, setCognitiveLoad]);

  // Format currency with emotional consideration
  const formatCurrency = useCallback(
    (amount: number): string => {
      const formatter = new Intl.NumberFormat('en-GB', {
        style: 'currency',
        currency,
        minimumFractionDigits: 0,
        maximumFractionDigits: amount < 100 ? 2 : 0,
      });

      return formatter.format(amount);
    },
    [currency],
  );

  // Calculate color based on trend and emotional resonance
  const getTrendColor = useCallback((): string => {
    const baseColors: Record<OracleState['trend'], string> = {
      rising: 'text-emerald-600',
      falling: 'text-rose-600',
      stable: 'text-amber-600',
      volatile: 'text-violet-600',
    };

    const vec = currentResonance as unknown as number[] | undefined;
    const anxiety =
      Array.isArray(vec) && vec.length > 1 && typeof vec[1] === 'number'
        ? vec[1]
        : 0;
    const excitement =
      Array.isArray(vec) && vec.length > 3 && typeof vec[3] === 'number'
        ? vec[3]
        : 0;

    if (anxiety > 0.7) {
      return oracleState.trend === 'rising'
        ? 'text-rose-700'
        : baseColors[oracleState.trend];
    }
    if (excitement > 0.7) {
      return oracleState.trend === 'rising'
        ? 'text-emerald-700'
        : baseColors[oracleState.trend];
    }

    return baseColors[oracleState.trend];
  }, [oracleState.trend, currentResonance]);

  // Generate Oracle's poetic insight
  const generateOracleInsight = useCallback((): string => {
    const { trend, confidence, predictedPrice, currentPrice } = oracleState;
    const change = ((predictedPrice - currentPrice) / currentPrice) * 100;
    const absoluteChange = Math.abs(change);

    const insights: Record<OracleState['trend'], string[]> = {
      rising: [
        `The currents flow upward, a ${absoluteChange.toFixed(
          1,
        )}% ascent whispers of coming value`,
        `Gentle inflation breathes life, ${absoluteChange.toFixed(
          1,
        )}% growth dances on the horizon`,
        `Ascending patterns emerge, a ${absoluteChange.toFixed(
          1,
        )}% rise in the market's breath`,
      ],
      falling: [
        `Ebbing tides reveal space, ${absoluteChange.toFixed(
          1,
        )}% retreat makes room for new journeys`,
        `The market exhales, ${absoluteChange.toFixed(
          1,
        )}% release creates opportunities`,
        `Descending rhythm, ${absoluteChange.toFixed(
          1,
        )}% fall whispers of patient waiting`,
      ],
      stable: [
        'Still waters run deep, prices hold their gentle course',
        'The market breathes steadily, no urgent winds blow',
        'Calm patterns prevail, stability graces the journey',
      ],
      volatile: [
        `Churning waters speak of ${absoluteChange.toFixed(
          1,
        )}% uncertainty, choose your moment wisely`,
        `The market dances unpredictably, ${absoluteChange.toFixed(
          1,
        )}% waves require steady hands`,
        `Swirling currents suggest caution, ${absoluteChange.toFixed(
          1,
        )}% variance in the air`,
      ],
    };

    const trendInsights = insights[trend];
    const confidenceIndex = Math.floor(
      (1 - confidence) * (trendInsights.length - 1),
    );
    return trendInsights[confidenceIndex];
  }, [oracleState]);

  // Price history for canonical PriceTrendTag
  const priceHistory = useMemo(
    () => [
      {
        date: new Date(
          Date.now() - predictionHorizon * 24 * 60 * 60 * 1000,
        ),
        price: basePrice,
      },
      {
        date: new Date(oracleState.lastUpdated || Date.now()),
        price: oracleState.predictedPrice,
      },
    ],
    [basePrice, oracleState.predictedPrice, oracleState.lastUpdated, predictionHorizon],
  );

  // Handle cognitive overload
  const isCognitiveOverload = cognitiveLoad.current > cognitiveLoadThreshold;

  if (isCognitiveOverload) {
    return (
      <EmotionalCard
        emotionalState="overwhelmed"
        className={`p-4 ${className}`}
      >
        <div className="text-center space-y-2">
          <div className="text-lg font-calming text-amber-700">
            Oracle is calming the waters
          </div>
          <div className="text-sm text-gray-600">
            Price information is temporarily simplified for clarity
          </div>
          <div className="text-2xl font-bold text-gray-800">
            {formatCurrency(basePrice)}
          </div>
        </div>
      </EmotionalCard>
    );
  }

  return (
    <EmotionalCard
      emotionalState={
        oracleState.trend === 'volatile' ? 'anxious' : emotionalState ?? 'calm'
      }
      className={`p-6 space-y-4 ${className}`}
    >
      {/* Header with Oracle status */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <ResonanceIndicator
            size="small"
            resonanceLevel={Math.round(oracleState.resonanceStability * 100)}
            emotionalState={emotionalState}
            cognitiveLoad={Math.round(cognitiveLoad.current * 100)}
          />
          <h3 className="text-lg font-semibold text-gray-900 font-dyslexia">
            Price Oracle
          </h3>
        </div>
        <div className="text-sm text-gray-500">
          {new Date(oracleState.lastUpdated).toLocaleTimeString('en-GB', {
            hour: '2-digit',
            minute: '2-digit',
          })}
        </div>
      </div>

      {/* Error state */}
      {predictionError && (
        <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg">
          <div className="text-rose-800 text-sm font-medium">
            Oracle Resonance Disrupted
          </div>
          <div className="text-rose-600 text-xs mt-1">
            {predictionError.length > 80
              ? `${predictionError.slice(0, 77)}...`
              : predictionError}
          </div>
        </div>
      )}

      {/* Price display */}
      <div className="grid grid-cols-2 gap-4">
        <div className="text-center p-3 bg-gray-50 rounded-lg">
          <div className="text-xs text-gray-600 mb-1 font-dyslexia">Current</div>
          <div className="text-xl font-bold text-gray-900 font-dyslexia">
            {formatCurrency(oracleState.currentPrice)}
          </div>
        </div>

        <div className="text-center p-3 bg-white border-2 border-dashed border-gray-200 rounded-lg">
          <div className="text-xs text-gray-600 mb-1 font-dyslexia">
            Predicted
          </div>
          <div className={`text-xl font-bold ${getTrendColor()} font-dyslexia`}>
            {formatCurrency(oracleState.predictedPrice)}
          </div>
        </div>
      </div>

      {/* Trend and confidence */}
      <div className="flex items-center justify-between">
        <PriceTrendTag
          priceHistory={priceHistory}
          currentPrice={oracleState.currentPrice}
          simplified
        />

        <div className="text-xs text-gray-500">
          {Math.round(oracleState.confidence * 100)}% confidence
        </div>
      </div>

      {/* Oracle insight */}
      <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg">
        <div className="text-xs text-amber-800 italic leading-relaxed font-dyslexia">
          {generateOracleInsight()}
        </div>
      </div>

      {/* Loading state */}
      {isCalculating && (
        <div className="absolute inset-0 bg-white bg-opacity-80 flex items-center justify-center rounded-lg">
          <div className="flex items-center space-x-2 text-gray-600">
            <div className="w-4 h-4 border-2 border-amber-500 border-t-transparent rounded-full animate-spin" />
            <span className="text-sm font-dyslexia">
              Consulting Oracle...
            </span>
          </div>
        </div>
      )}
    </EmotionalCard>
  );
};

// Memoize component to prevent unnecessary re-renders
export default React.memo(PriceOracle);
