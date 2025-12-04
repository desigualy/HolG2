// components/Charts/PriceForecast.tsx
import React, { useState, useCallback, useMemo, useRef, ReactNode } from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  ReferenceLine,
  Brush
} from 'recharts';
import { useResizeObserver } from '../../hooks/accessibility/useResizeObserver';
import { useCognitiveLoad } from '../../hooks/cognitive/useCognitiveLoad';
import { useDyslexiaFont } from '../../hooks/accessibility/useDyslexiaFont';
import { EmotionalCard } from '../ui';
import DogsBodLoader from '../DogsBod-i';
import HealMonitor from '../He@l';
import useVoiceNav from '../../hooks/accessibility/useVoiceNav';
import { useEmotionalResonance } from '../../hooks/emotional/useEmotionalResonance';
import { formatCurrency } from '../../lib/utils';

// Local lightweight UI helpers for this chart
const GentleTitle: React.FC<{ className?: string; children: ReactNode }> = ({
  className = '',
  children
}) => (
  <h2 className={`text-lg font-semibold text-gray-800 ${className}`}>
    {children}
  </h2>
);

const ResonanceIndicator: React.FC<{
  level: number;
  label?: string;
  description?: string;
}> = ({ level, label = 'Resonance', description }) => {
  const pct = Math.max(0, Math.min(1, level || 0));
  return (
    <div className="mt-2">
      <div className="flex items-center justify-between mb-1">
        <span className="text-sm font-medium text-gray-700">{label}</span>
        <span className="text-xs text-gray-500">{Math.round(pct * 100)}%</span>
      </div>
      <div className="w-full h-2 rounded-full bg-gray-200 overflow-hidden">
        <div
          className="h-full rounded-full bg-calm-blue transition-all duration-300"
          style={{ width: `${pct * 100}%` }}
        />
      </div>
      {description && (
        <p className="mt-1 text-xs text-gray-500">{description}</p>
      )}
    </div>
  );
};

// Types
type PricePoint = {
  date: string;
  price: number | null;
  predictedPrice: number | null;
  minPredicted?: number;
  maxPredicted?: number;
  confidence?: number;
  isPeak?: boolean;
  isLow?: boolean;
};

interface PriceForecastProps {
  data: PricePoint[];
  currency?: string;
  title?: string;
  subtitle?: string;
  loading?: boolean;
  error?: string | null;
  timeframe?: 'daily' | 'weekly' | 'monthly';
  resonanceLevel?: number;
  onTimeframeChange?: (timeframe: 'daily' | 'weekly' | 'monthly') => void;
  onDataPointHover?: (point: PricePoint | null) => void;
}

const CHART_COLORS = {
  historical: '#4a6fa5', // Calm blue
  forecast: '#6da05c', // Calm green
  confidence: 'rgba(106, 168, 79, 0.15)',
  peak: '#e74c3c',
  low: '#3498db',
  grid: '#e0e0e0',
  text: '#333333',
  background: '#ffffff',
  error: '#e74c3c'
};

export const PriceForecast = ({
  data,
  currency = 'USD',
  title = 'Price Resonance Forecast',
  subtitle = 'Historical and predicted travel costs',
  loading = false,
  error = null,
  timeframe = 'weekly',
  resonanceLevel = 0,
  onTimeframeChange,
  onDataPointHover
}: PriceForecastProps) => {
  const { cognitiveLoad, increaseLoad, reduceLoad } = useCognitiveLoad();
  const { isDyslexic } = useDyslexiaFont();
  const { emotionalState } = useEmotionalResonance();
  const [hoveredItem, setHoveredItem] = useState<string | null>(null);
  const [showConfidence, setShowConfidence] = useState(true);
  const [activePoint, setActivePoint] = useState<PricePoint | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Handle chart resize with cognitive load awareness
  const { width } = useResizeObserver(containerRef, {
      onResize: () => increaseLoad(0.05),
      onResizeEnd: () => reduceLoad(0.05)
  });

  // Format date based on timeframe
  const formatDate = useCallback((date: string) => {
    const d = new Date(date);
    switch (timeframe) {
      case 'daily':
        return d.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric' });
      case 'weekly':
        return `W${Math.ceil(d.getDate() / 7)} ${d.toLocaleDateString(undefined, { month: 'short' })}`;
      case 'monthly':
        return d.toLocaleDateString(undefined, { month: 'short' });
      default:
        return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
    }
  }, [timeframe]);

  // Custom tooltip
  const CustomTooltip = ({ active, payload }: any) => {
    if (!active || !payload || payload.length === 0 || cognitiveLoad > 0.8) return null;

    const point = payload[0]?.payload as PricePoint;
    return (
      <div className={`p-4 bg-white border border-soft-gray rounded-lg shadow-lg min-w-[200px] ${isDyslexic ? 'font-dyslexia' : ''}`}>
        <p className="font-semibold">{formatDate(point.date)}</p>

        {point.price !== null && (
          <p className="mt-2">
            <span className="block text-sm text-soft-gray">Actual Price:</span>
            <strong style={{ color: CHART_COLORS.historical }}>
              {formatCurrency(point.price, currency)}
            </strong>
          </p>
        )}

        {point.predictedPrice !== null && (
          <p className="mt-1">
            <span className="block text-sm text-soft-gray">Forecast Price:</span>
            <strong style={{ color: CHART_COLORS.forecast }}>
              {formatCurrency(point.predictedPrice, currency)}
            </strong>
          </p>
        )}

        {showConfidence && point.minPredicted !== undefined && point.maxPredicted !== undefined && (
          <p className="mt-1">
            <span className="block text-sm text-soft-gray">Confidence Range:</span>
            {formatCurrency(point.minPredicted, currency)} - {formatCurrency(point.maxPredicted, currency)}
          </p>
        )}

        {point.isPeak && (
          <p className="mt-2 text-soft-red font-semibold">Peak Travel Period</p>
        )}

        {point.isLow && (
          <p className="mt-2 text-calm-blue font-semibold">Low Season Opportunity</p>
        )}
      </div>
    );
  };

  // Find peaks and lows in the data
  const { peaks, lows } = useMemo(() => {
    const peaks: PricePoint[] = [];
    const lows: PricePoint[] = [];

    if (data.length > 10 && cognitiveLoad < 0.7) {
      // Simple peak detection - compare to neighbors
      for (let i = 1; i < data.length - 1; i++) {
        const prev = data[i - 1].price ?? data[i - 1].predictedPrice;
        const current = data[i].price ?? data[i].predictedPrice;
        const next = data[i + 1].price ?? data[i + 1].predictedPrice;

        if (prev !== null && current !== null && next !== null) {
          if (current > prev && current > next) {
            peaks.push(data[i]);
          } else if (current < prev && current < next) {
            lows.push(data[i]);
          }
        }
      }
    }

    return { peaks, lows };
  }, [data, cognitiveLoad]);

  // Handle timeframe change
  const handleTimeframeChange = (newTimeframe: 'daily' | 'weekly' | 'monthly') => {
    if (onTimeframeChange) {
      onTimeframeChange(newTimeframe);
      reduceLoad(0.1);
    }
  };

  // Reset chart view
  function handleResetView() {
    if (containerRef.current) {
      const brush = containerRef.current.querySelector('.recharts-brush');
      if (brush) {
        brush.dispatchEvent(new Event('mousedown', { bubbles: true }));
      }
    }
    reduceLoad(0.15);
  }

  // Explain peaks
  function handleExplainPeaks() {
    if (peaks.length > 0 && cognitiveLoad < 0.7) {
      const peakDate = new Date(peaks[0].date).toLocaleDateString();
      alert(
        `Peak prices typically occur around holidays and popular travel seasons. The next peak is forecast around ${peakDate}.`
      );
    }
    reduceLoad(0.05);
  }

  // Voice navigation commands – adapt to UseVoiceNavigationOptions shape
  useVoiceNav({
    commands: [
      { command: 'show confidence', callback: () => setShowConfidence(true) },
      { command: 'hide confidence', callback: () => setShowConfidence(false) },
      { command: 'reset view', callback: handleResetView },
      { command: 'explain peaks', callback: handleExplainPeaks }
    ]
  } as any);

  // Handle point hover
  const handlePointHover = (point: PricePoint | null) => {
    setActivePoint(point);
    if (onDataPointHover) {
      onDataPointHover(point);
    }
  };

  // Calculate domain for YAxis
  const calculateDomain = () => {
    const allValues = data
      .flatMap(d => [
        d.price,
        d.predictedPrice,
        d.minPredicted,
        d.maxPredicted
      ])
      .filter(val => val !== null) as number[];

    if (allValues.length === 0) return [0, 1000];

    const min = Math.min(...allValues);
    const max = Math.max(...allValues);
    const padding = (max - min) * 0.1;

    return [Math.max(0, min - padding), Math.ceil(max + padding)];
  };

  // Find the split point between historical and forecast data
  const findForecastStart = () => {
    const forecastStart = data.find(point => point.predictedPrice !== null);
    return forecastStart ? forecastStart.date : null;
  };

  const forecastStartDate = findForecastStart();
  const yDomain = calculateDomain();

  // Adjust colors based on emotional state
  const getChartColors = () => {
    if (emotionalState === 'anxious') {
      return {
        ...CHART_COLORS,
        historical: '#5d8aa8', // Softer blue
        forecast: '#5a9e5a' // Softer green
      };
    }
    return CHART_COLORS;
  };

  const colors = getChartColors();

  return (
    <div
      ref={containerRef}
      className="relative p-4 bg-white rounded-lg border border-soft-gray"
      style={{ maxWidth: '100%' }}
    >
      {/* Heal + DogsBod panels – props removed to match actual component types */}
      <HealMonitor />
      <DogsBodLoader />

      <div className="mb-6">
        <GentleTitle className="mb-1">
          {title}
        </GentleTitle>
        {subtitle && (
          <p className={`text-soft-gray ${isDyslexic ? 'font-dyslexia' : ''}`}>
            {subtitle}
          </p>
        )}
      </div>

      <div className="flex flex-wrap justify-between items-center mb-4">
        <div className={`flex space-x-2 mb-2 md:mb-0 ${isDyslexic ? 'font-dyslexia' : ''}`}>
          <button
            onClick={() => handleTimeframeChange('daily')}
            className={`px-3 py-1 rounded-lg ${
              timeframe === 'daily'
                ? 'bg-calm-blue text-white'
                : 'bg-soft-white border border-soft-gray'
            }`}
          >
            Daily
          </button>
          <button
            onClick={() => handleTimeframeChange('weekly')}
            className={`px-3 py-1 rounded-lg ${
              timeframe === 'weekly'
                ? 'bg-calm-blue text-white'
                : 'bg-soft-white border border-soft-gray'
            }`}
          >
            Weekly
          </button>
          <button
            onClick={() => handleTimeframeChange('monthly')}
            className={`px-3 py-1 rounded-lg ${
              timeframe === 'monthly'
                ? 'bg-calm-blue text-white'
                : 'bg-soft-white border border-soft-gray'
            }`}
          >
            Monthly
          </button>
        </div>

        <div className="flex items-center">
          <label className={`flex items-center mr-4 ${isDyslexic ? 'font-dyslexia' : ''}`}>
            <input
              type="checkbox"
              checked={showConfidence}
              onChange={() => setShowConfidence(!showConfidence)}
              className="mr-2 h-4 w-4 text-calm-blue focus:ring-calm-blue"
            />
            Confidence Ranges
          </label>

          <button
            onClick={handleResetView}
            className="px-3 py-1 border border-soft-gray rounded-lg hover:bg-soft-white"
          >
            Reset View
          </button>
        </div>
      </div>

      {error ? (
        <EmotionalCard className="my-8">
          <p className="text-lg font-semibold">Price Resonance Disrupted</p>
          <p className="mt-2">{error}</p>
          <button
            onClick={() => reduceLoad(0.3)}
            className="mt-4 px-4 py-2 bg-calm-blue text-white rounded-lg"
          >
            Retry Connection
          </button>
        </EmotionalCard>
      ) : (
        <div className="relative" style={{ height: '450px' }}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={data}
              margin={{ top: 20, right: 30, left: 20, bottom: 50 }}
              onMouseMove={(evt: any) => {
                if (evt && evt.activePayload) {
                  handlePointHover(evt.activePayload[0]?.payload as PricePoint);
                }
              }}
              onMouseLeave={() => handlePointHover(null)}
            >
              <defs>
                <linearGradient id="historicalFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={colors.historical} stopOpacity={0.2} />
                  <stop offset="95%" stopColor={colors.historical} stopOpacity={0.05} />
                </linearGradient>
                <linearGradient id="forecastFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={colors.forecast} stopOpacity={0.2} />
                  <stop offset="95%" stopColor={colors.forecast} stopOpacity={0.05} />
                </linearGradient>
              </defs>

              <CartesianGrid
                strokeDasharray="3 3"
                stroke={colors.grid}
                vertical={false}
              />

              <XAxis
                dataKey="date"
                tickFormatter={formatDate}
                tick={{ fill: colors.text }}
                tickMargin={10}
                angle={width < 600 ? -45 : 0}
                height={width < 600 ? 60 : 40}
              />

              <YAxis
                domain={yDomain}
                tick={{ fill: colors.text }}
                tickFormatter={(value) => formatCurrency(value, currency)}
                width={90}
              />

              <Tooltip
                content={<CustomTooltip />}
                isAnimationActive={cognitiveLoad < 0.7}
              />

              <Legend
                verticalAlign="top"
                height={40}
                wrapperStyle={{ paddingBottom: '10px' }}
              />

              {forecastStartDate && (
                <ReferenceLine
                  x={forecastStartDate}
                  stroke="#888"
                  strokeDasharray="3 3"
                  label={{
                    value: 'Forecast Start',
                    position: 'top',
                    fill: colors.text
                  }}
                />
              )}

              {/* Confidence Range */}
              {showConfidence && (
                <Area
                  name="Confidence Range"
                  dataKey="maxPredicted"
                  stroke="transparent"
                  fill={colors.confidence}
                  activeDot={false}
                  dot={false}
                  isAnimationActive={cognitiveLoad < 0.6}
                  stackId="confidence"
                />
              )}

              {/* Historical Price Area */}
              <Area
                name="Actual Price"
                type="monotone"
                dataKey="price"
                stroke={colors.historical}
                strokeWidth={2}
                fill="url(#historicalFill)"
                activeDot={{ r: 6, strokeWidth: 0 }}
                isAnimationActive={cognitiveLoad < 0.6}
              />

              {/* Forecast Price Area */}
              <Area
                name="Forecast Price"
                type="monotone"
                dataKey="predictedPrice"
                stroke={colors.forecast}
                strokeWidth={2}
                strokeDasharray="5 5"
                fill="url(#forecastFill)"
                activeDot={{ r: 6, strokeWidth: 0 }}
                isAnimationActive={cognitiveLoad < 0.6}
              />

              {/* Peak Indicators */}
              {peaks.map((peak, index) => (
                <ReferenceLine
                  key={`peak-${index}`}
                  x={peak.date}
                  stroke={colors.peak}
                  strokeDasharray="3 3"
                  strokeOpacity={0.7}
                  label={{
                    value: 'Peak',
                    position: 'insideTop',
                    fill: colors.peak,
                    fontSize: 10
                  }}
                />
              ))}

              {/* Low Indicators */}
              {lows.map((low, index) => (
                <ReferenceLine
                  key={`low-${index}`}
                  x={low.date}
                  stroke={colors.low}
                  strokeDasharray="3 3"
                  strokeOpacity={0.7}
                  label={{
                    value: 'Low',
                    position: 'insideBottom',
                    fill: colors.low,
                    fontSize: 10
                  }}
                />
              ))}

              <Brush
                dataKey="date"
                height={30}
                stroke={colors.grid}
                travellerWidth={10}
                tickFormatter={formatDate}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Active Point Insights */}
      {activePoint && cognitiveLoad < 0.7 && (
        <div className={`mt-4 p-4 bg-soft-white rounded-lg border border-soft-gray ${isDyslexic ? 'font-dyslexia' : ''}`}>
          <h3 className="font-semibold mb-2">Resonance Insights</h3>

          {activePoint.isPeak && (
            <p className="text-soft-red">
              <strong>Peak Season:</strong> Prices are highest during popular travel periods.
              Consider booking well in advance.
            </p>
          )}

          {activePoint.isLow && (
            <p className="text-calm-blue">
              <strong>Value Opportunity:</strong> Prices are at seasonal lows.
              Great time to book for budget-conscious travelers.
            </p>
          )}

          {activePoint.predictedPrice !== null && (
            <p>
              <strong>Forecast Confidence:</strong>
              {activePoint.confidence
                ? ` ${Math.round(activePoint.confidence * 100)}%`
                : ' Moderate'}{' '}
              reliability in this prediction
            </p>
          )}
        </div>
      )}

      {/* Cognitive Load Warning */}
      {cognitiveLoad > 0.7 && !error && (
        <div className="mt-4 p-3 bg-soft-yellow rounded-lg">
          <p className="font-semibold">Resonance Warning</p>
          <p>High cognitive load detected ({Math.round(cognitiveLoad * 100)}%). Consider simplifying the view.</p>
          <div className="flex gap-2 mt-2">
            <button
              onClick={() => setShowConfidence(false)}
              className="px-3 py-1 bg-calm-blue text-white rounded-lg"
            >
              Hide Confidence
            </button>
            <button
              onClick={handleResetView}
              className="px-3 py-1 border border-soft-gray rounded-lg"
            >
              Reset View
            </button>
          </div>
        </div>
      )}

      {/* Resonance Indicator */}
      <div className="mt-6">
        <ResonanceIndicator
          level={resonanceLevel}
          label="Forecast Stability"
        />
      </div>
    </div>
  );
};

export default function AutoStubComponent() { return null; }
