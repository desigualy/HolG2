// app/Predications/page.tsx
'use client';

import { useState, useEffect } from 'react';
import { useEmotionalResonance } from '@/hooks/emotional/useEmotionalResonance';
import { useCognitiveLoad } from '@/hooks/cognitive/useCognitiveLoad';
import { applyDyslexiaStyles } from '@/lib/accessibility/applyDyslexiaStyles';
import GentleTitle from '@/components/ui/GentleTitle';
import CalmSection from '@/components/ui/CalmSection';
import EmotionalCard from '@/components/ui/EmotionalCard';
import DogsBodLoader from '@/components/DogsBod/DogsBodLoader';
import HealMonitor from '@/components/He@l/HealMonitor';
import VoiceStatus from '@/components/voice/VoiceStatus';
import PriceForecast from '@/components/Charts/PriceForecast';
import ResonanceSelector from '@/components/predictions/ResonanceSelector';
import MissTriv from '@/components/MissTriv';
import { useVoiceNavigation } from '@/hooks/accessibility/useVoiceNav';
import OracleIndicator from '@/components/Oracle';
import CartElleOverlay from '@/components/Mapseer/CartElleOverlay';
import { useResonancePrediction } from '@/hooks/predictions/useResonancePrediction';
import { formatDate } from '@/utils/date';
import { getNeurodiverseTimings } from '@/utils/neurodiverseTime';
import { emotionalTruncate } from '@/utils/emotionalTruncate';

// palette builder
function buildPalette(resonance: number) {
  const clamped = Math.max(0, Math.min(100, resonance));
  const t = clamped / 100;

  const background = `hsl(${220 - 10 * t}, 40%, ${10 + 8 * t}%)`;
  const text = '#e5e7eb';
  const primary = `hsl(${40 + 10 * t}, 85%, ${60 - 5 * t}%)`;

  return { background, text, primary };
}

const CalmSectionAny = CalmSection as any;
const EmotionalCardAny = EmotionalCard as any;
const CartElleOverlayAny = CartElleOverlay as any;
const ResonanceSelectorAny = ResonanceSelector as any;
const PriceForecastAny = PriceForecast as any;
const OracleIndicatorAny = OracleIndicator as any;

export default function PredictionsPage() {
  const emotional = useEmotionalResonance() as any;
  const resonanceLevel: number = emotional?.resonanceLevel ?? 60;
  const currentTone: string = emotional?.currentTone ?? 'calm';
  const setResonance: (level: number) => void =
    emotional?.setResonance ?? (() => {});

  const cognitive = useCognitiveLoad() as any;
  const cognitiveLoad: number =
    cognitive?.cognitiveLoad ?? cognitive?.level ?? 50;

  const voiceNav = useVoiceNavigation() as any;
  const isVoiceActive: boolean = !!voiceNav?.isVoiceActive;

  const [selectedHorizon, setSelectedHorizon] = useState<
    'short' | 'medium' | 'long'
  >('medium');

  const [focusDestination, setFocusDestination] = useState<string | null>(null);
  const [predictionData, setPredictionData] = useState<any[] | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const { fetchPredictions } = useResonancePrediction();

  const palette = buildPalette(resonanceLevel);
  const fontScale = cognitiveLoad > 60 ? 1.1 : 1.0;

  useEffect(() => {
    applyDyslexiaStyles(true);

    const loadPredictions = async () => {
      try {
        setLoading(true);
        setError(null);

        const predictions = await fetchPredictions({
          horizon: selectedHorizon,
          resonance: resonanceLevel,
          tone: currentTone,
          focus: focusDestination,
        });

        setPredictionData(predictions);
      } catch (err) {
        console.error('Prediction fetch error:', err);
        setError('Oracle signals could not be received');
        setResonance(0.3);
      } finally {
        setLoading(false);
      }
    };

    loadPredictions();
  }, [selectedHorizon, focusDestination, resonanceLevel, currentTone]);

  useEffect(() => {
    if (!isVoiceActive || !predictionData) return;

    const commands = {
      'show short term': () => setSelectedHorizon('short'),
      'show medium term': () => setSelectedHorizon('medium'),
      'show long term': () => setSelectedHorizon('long'),
      focusOn: (destination: string) => {
        const match = predictionData.find((p) =>
          String(p.destination || '')
            .toLowerCase()
            .includes(destination.toLowerCase())
        );
        if (match) setFocusDestination(match.destination);
      },
      clearFocus: () => setFocusDestination(null),
    };

    return () => {
      void commands;
    };
  }, [isVoiceActive, predictionData]);

  const filteredPredictions = focusDestination
    ? predictionData?.filter((p) => p.destination === focusDestination)
    : predictionData;

  return (
    <div
      className="min-h-screen p-4 transition-all duration-700"
      style={{
        backgroundColor: palette.background,
        color: palette.text,
        fontSize: `${fontScale}rem`,
        lineHeight: cognitiveLoad > 60 ? '2.2' : '1.8',
      }}
    >
      {/* HealMonitor currently takes no resonance prop in its TS definition */}
      <HealMonitor />
      <MissTriv />
      <VoiceStatus />
      <CartElleOverlayAny resonance={resonanceLevel} />

      <div className="max-w-6xl mx-auto">
        <div className="flex flex-wrap justify-between items-start gap-4 mb-6 pt-4">
          <GentleTitle className="flex-1 min-w-[300px]">
            Oracle Forecasts
          </GentleTitle>

          <OracleIndicatorAny resonance={resonanceLevel} />
        </div>

        <CalmSectionAny title="Oracle Guidance" className="mb-8 p-6 rounded-xl">
          <p className="mb-4 leading-relaxed">
            The Oracle reveals travel patterns before they emerge. These
            forecasts are resonance-tuned to your emotional frequency, showing
            only what matters to you.
          </p>

          <ResonanceSelectorAny
            selectedHorizon={selectedHorizon}
            onHorizonChange={setSelectedHorizon}
            focusDestination={focusDestination}
            onClearFocus={() => setFocusDestination(null)}
            palette={palette}
            resonanceLevel={resonanceLevel}
          />
        </CalmSectionAny>

        {loading ? (
          <CalmSectionAny title="Receiving Signals" className="p-8 text-center">
            <DogsBodLoader />
            <p className="mt-4">Receiving Oracle signals...</p>
            <p className="text-sm opacity-75">
              Resonance tuning at {Math.round(resonanceLevel * 100)}%
            </p>
          </CalmSectionAny>
        ) : error ? (
          <EmotionalCardAny className="p-8 text-center">
            <h2 className="text-xl mb-4">Oracle Silence</h2>
            <p>The resonance signals could not be interpreted.</p>
            <p className="mt-2 text-sm">
              Please try again when the connection stabilizes.
            </p>
            <button
              className="mt-4 px-4 py-2 rounded-lg"
              style={{
                backgroundColor: palette.primary,
                color: palette.background,
              }}
              onClick={() => window.location.reload()}
            >
              Reconnect
            </button>
          </EmotionalCardAny>
        ) : filteredPredictions && filteredPredictions.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {filteredPredictions.map((prediction) => (
              <PredictionCard
                key={`${prediction.destination}-${prediction.horizon}`}
                prediction={prediction}
                palette={palette}
                resonanceLevel={resonanceLevel}
                onFocus={() => setFocusDestination(prediction.destination)}
                isFocused={focusDestination === prediction.destination}
                cognitiveLoad={cognitiveLoad}
              />
            ))}
          </div>
        ) : (
          <EmotionalCardAny className="p-8 text-center">
            <h2 className="text-xl mb-4">No Resonant Forecasts</h2>
            <p>
              The Oracle found no travel patterns matching your current
              resonance.
            </p>
            <p className="mt-2 text-sm">
              Try adjusting your emotional tone or horizon.
            </p>
          </EmotionalCardAny>
        )}

        <div className="text-center text-sm mt-12 pb-8 opacity-75">
          <p>
            Oracle Resonance System v2.4 •{' '}
            {(() => {
              const { notificationMs } = (getNeurodiverseTimings as any)(
                'CURIOUS',
                10,
                { baseTransitionMs: 600, baseNotificationMs: 2400 }
              );
              return Math.max(1, Math.round(notificationMs / 1000)) + 's';
            })()}
          </p>
          <p>
            Emotional Tone: {currentTone} • Resonance:{' '}
            {resonanceLevel.toFixed(1)}
          </p>
        </div>
      </div>
    </div>
  );
}

const PredictionCard = ({
  prediction,
  palette,
  resonanceLevel,
  onFocus,
  isFocused,
  cognitiveLoad,
}: {
  prediction: any;
  palette: any;
  resonanceLevel: number;
  onFocus: () => void;
  isFocused: boolean;
  cognitiveLoad: number;
}) => {
  const horizonLabels: Record<'short' | 'medium' | 'long', string> = {
    short: '3 months',
    medium: '6 months',
    long: '1 year',
  };

  const horizonKey = (prediction.horizon ?? 'medium') as
    | 'short'
    | 'medium'
    | 'long';

  const highLoad = cognitiveLoad > 60;

  return (
    <EmotionalCardAny
      className={`overflow-hidden transition-all ${
        isFocused ? 'ring-4' : ''
      }`}
      style={{
        borderColor: isFocused ? palette.primary : 'transparent',
        backgroundColor: `${palette.background}${isFocused ? 'FF' : 'F8'}`,
      }}
      resonance={resonanceLevel}
    >
      <div className="p-5">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h3 className="text-xl font-calm mb-1">
              {prediction.destination}
            </h3>
            <div className="flex items-center gap-2 text-sm opacity-80">
              <span>{horizonLabels[horizonKey]}</span>
              <span>•</span>
              <span>
                Resonance:{' '}
                {((prediction.resonanceScore ?? 0) * 100).toFixed(0)}%
              </span>
            </div>
          </div>

          <button
            onClick={onFocus}
            className={`px-3 py-1 rounded-full text-xs ${
              isFocused ? 'font-medium' : 'opacity-70 hover:opacity-100'
            }`}
            style={{
              backgroundColor: isFocused
                ? palette.primary
                : `${palette.primary}20`,
              color: isFocused ? palette.background : palette.primary,
            }}
            aria-label={
              isFocused
                ? `Remove focus from ${prediction.destination}`
                : `Focus on ${prediction.destination}`
            }
          >
            {isFocused ? 'Focused' : 'Focus'}
          </button>
        </div>

        <div className="mb-5">
          <PriceForecastAny
            data={prediction.priceForecast}
            currency={prediction.currency}
            palette={palette}
          />
        </div>

        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <div className="font-medium mb-1">Demand Forecast</div>
            <div className="flex items-center">
              <div
                className="w-24 h-2 rounded-full mr-2"
                style={{ backgroundColor: `${palette.primary}30` }}
              >
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${(prediction.demandForecast ?? 0) * 100}%`,
                    backgroundColor: palette.primary,
                  }}
                ></div>
              </div>
              <span>
                {Math.round((prediction.demandForecast ?? 0) * 100)}%
              </span>
            </div>
          </div>

          <div>
            <div className="font-medium mb-1">Best Time</div>
            <div>{formatDate(new Date(prediction.bestTime))}</div>
          </div>
        </div>

        <div className="mt-4 pt-4 border-t border-opacity-20">
          <div className="font-medium mb-2">Oracle Notes</div>
          <p className="text-sm">
            {emotionalTruncate(prediction.notes ?? '', {
              maxLength: highLoad ? 120 : 200,
            })}
          </p>
        </div>
      </div>

      <div
        className="px-5 py-3 text-xs flex justify-between items-center"
        style={{ backgroundColor: `${palette.primary}10` }}
      >
        <span>
          Forecast generated{' '}
          {(() => {
            const { notificationMs } = (getNeurodiverseTimings as any)(
              'CURIOUS',
              10,
              { baseTransitionMs: 800, baseNotificationMs: 2200 }
            );
            return Math.max(1, Math.round(notificationMs / 1000)) + 's';
          })()}
        </span>
        <span>
          Confidence:{' '}
          {Math.round((prediction.confidence ?? 0) * 100)}%
        </span>
      </div>
    </EmotionalCardAny>
  );
};
