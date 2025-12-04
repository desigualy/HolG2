// components/Charts/DemandForecastChart.tsx
'use client';

import React, { useCallback, useState, useRef } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  ReferenceLine,
  Brush,
} from 'recharts';
import { useResizeObserver } from '../../hooks/accessibility/useResizeObserver';
import { useCognitiveLoad } from '../../hooks/cognitive/useCognitiveLoad';
import { useDyslexiaFont } from '../../hooks/accessibility/useDyslexiaFont';
import GentleTitle from '../ui/GentleTitle';
import DogsBodLoader from '../DogsBod-i/DogsBodLoader';
import HealMonitor from '../He@l/HealMonitor';
import EmotionalCard from '../ui/EmotionalCard';

// Types
type ForecastPoint = {
  date: string;
  historical: number | null;
  forecast: number | null;
  lowerBound?: number;
  upperBound?: number;
  confidence?: number;
};

interface DemandForecastProps {
  data: ForecastPoint[];
  title?: string;
  loading?: boolean;
  error?: string | null;
  timeframe?: 'daily' | 'weekly' | 'monthly';
  resonanceLevel?: number;
  onTimeframeChange?: (timeframe: 'daily' | 'weekly' | 'monthly') => void;
}

const CHART_COLORS = {
  historical: '#4a6fa5', // Calm blue
  forecast: '#6da05c', // Calm green
  confidence: 'rgba(106, 168, 79, 0.1)',
  grid: '#e0e0e0',
  text: '#333333',
  background: '#ffffff',
  error: '#e74c3c',
};

export const DemandForecastChart = ({
  data,
  title = 'Travel Demand Resonance',
  loading = false,
  error = null,
  timeframe = 'weekly',
  resonanceLevel = 0,
  onTimeframeChange,
}: DemandForecastProps) => {
  const { cognitiveLoad, increaseLoad, reduceLoad } = useCognitiveLoad();
  const { isDyslexic } = useDyslexiaFont();
  const [hoveredItem, setHoveredItem] = useState<string | null>(null);
  const [showConfidence, setShowConfidence] = useState(true);
  const containerRef = useRef<HTMLDivElement>(null);

  // Handle chart resize with cognitive load awareness
  const { width } = useResizeObserver(containerRef, {
    onResize: () => increaseLoad(0.05),
    onResizeEnd: () => reduceLoad(0.05),
  });

  // Format date based on timeframe
  const formatDate = useCallback(
    (date: string) => {
      const d = new Date(date);
      switch (timeframe) {
        case 'daily':
          return d.toLocaleDateString(undefined, { weekday: 'short' });
        case 'weekly':
          return `W${Math.ceil(d.getDate() / 7)}`;
        case 'monthly':
          return d.toLocaleDateString(undefined, { month: 'short' });
        default:
          return d.toLocaleDateString(undefined, {
            month: 'short',
            day: 'numeric',
          });
      }
    },
    [timeframe],
  );

  // Custom tooltip
  const CustomTooltip = ({ active, payload }: any) => {
    if (!active || !payload || cognitiveLoad > 0.8) return null;

    const point = payload[0]?.payload as ForecastPoint;
    return (
      <div
        className={`p-3 bg-white border border-soft-gray rounded-lg shadow-lg ${
          isDyslexic ? 'font-dyslexia' : ''
        }`}
      >
        <p className="font-semibold">
          {new Date(point.date).toLocaleDateString()}
        </p>
        {point.historical !== null && (
          <p style={{ color: CHART_COLORS.historical }}>
            Past Resonance:{' '}
            <strong>{point.historical.toLocaleString()}</strong>
          </p>
        )}
        {point.forecast !== null && (
          <p style={{ color: CHART_COLORS.forecast }}>
            Forecast Resonance:{' '}
            <strong>{point.forecast.toLocaleString()}</strong>
          </p>
        )}
        {showConfidence &&
          point.lowerBound !== undefined &&
          point.upperBound !== undefined && (
            <p className="text-sm text-soft-gray">
              Confidence:{' '}
              {point.lowerBound.toLocaleString()} -{' '}
              {point.upperBound.toLocaleString()}
            </p>
          )}
      </div>
    );
  };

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
      containerRef.current
        .querySelector('.recharts-brush')
        ?.dispatchEvent(new Event('mousedown', { bubbles: true }));
    }
    reduceLoad(0.15);
  }

  // Handle mouse enter on chart elements
  const handleMouseEnter = (dataKey: string) => {
    setHoveredItem(dataKey);
    increaseLoad(0.03);
  };

  // Handle mouse leave
  const handleMouseLeave = () => {
    setHoveredItem(null);
    reduceLoad(0.03);
  };

  // Render confidence band if enabled
  const renderConfidenceBand = () => {
    if (!showConfidence) return null;

    return (
      <defs>
        <linearGradient id="confidenceFill" x1="0" y1="0" x2="0" y2="1">
          <stop
            offset="5%"
            stopColor={CHART_COLORS.confidence}
            stopOpacity={0.8}
          />
          <stop
            offset="95%"
            stopColor={CHART_COLORS.confidence}
            stopOpacity={0.1}
          />
        </linearGradient>
      </defs>
    );
  };

  // Calculate domain padding for YAxis
  const calculateDomain = (dataKey: keyof ForecastPoint) => {
    const values = data
      .map(d => d[dataKey])
      .filter(val => val !== null) as number[];
    if (values.length === 0) return [0, 100];

    const max = Math.max(...values);
    return [0, Math.ceil(max * 1.15)];
  };

  // Find the split point between historical and forecast data
  const findForecastStart = () => {
    const lastHistoricalIndex = data.findIndex(
      point => point.forecast !== null,
    );
    return lastHistoricalIndex >= 0 ? data[lastHistoricalIndex].date : null;
  };

  const forecastStartDate = findForecastStart();

  return (
    <div
      ref={containerRef}
      className="relative p-4 bg-white rounded-lg border border-soft-gray"
      style={{ maxWidth: '100%' }}
    >
      {/* He@l – no threshold prop */}
      <HealMonitor />
      {/* DogsBod loader – use valid props shape and only render when loading */}
      {loading && <DogsBodLoader task="DEMAND_FORECAST_LOADING" />}

      <div className="flex flex-wrap justify-between items-center mb-4">
        <GentleTitle className="mb-2 md:mb-0">{title}</GentleTitle>

        <div className={`flex space-x-2 ${isDyslexic ? 'font-dyslexia' : ''}`}>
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
      </div>

      {error ? (
        <EmotionalCard className="my-8">
          <p className="text-lg">Resonance Disruption</p>
          <p className="mt-2">{error}</p>
          <button
            onClick={() => reduceLoad(0.3)}
            className="mt-4 px-4 py-2 bg-calm-blue text-white rounded-lg"
          >
            Retry Connection
          </button>
        </EmotionalCard>
      ) : (
        <div className="relative" style={{ height: '400px' }}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={data}
              margin={{ top: 20, right: 30, left: 20, bottom: 50 }}
              onMouseEnter={() => handleMouseEnter('chart')}
              onMouseLeave={handleMouseLeave}
            >
              {renderConfidenceBand()}

              <CartesianGrid
                strokeDasharray="3 3"
                stroke={CHART_COLORS.grid}
                vertical={false}
              />

              <XAxis
                dataKey="date"
                tickFormatter={formatDate}
                tick={{ fill: CHART_COLORS.text }}
                tickMargin={10}
                angle={width < 600 ? -45 : 0}
                height={width < 600 ? 60 : 40}
              />

              <YAxis
                domain={calculateDomain('historical')}
                tick={{ fill: CHART_COLORS.text }}
                tickFormatter={value => value.toLocaleString()}
                width={80}
              />

              <Tooltip
                content={<CustomTooltip />}
                position={{ y: -40 }}
                isAnimationActive={cognitiveLoad < 0.7}
              />

              <Legend
                verticalAlign="top"
                height={40}
                wrapperStyle={{ paddingBottom: '10px' }}
                onClick={e =>
                  e.dataKey === 'confidence' &&
                  setShowConfidence(prev => !prev)
                }
              />

              {forecastStartDate && (
                <ReferenceLine
                  x={forecastStartDate}
                  stroke="#888"
                  strokeDasharray="3 3"
                  label={{
                    value: 'Forecast Start',
                    position: 'top',
                    fill: CHART_COLORS.text,
                  }}
                />
              )}

              {/* Historical Data Line */}
              <Line
                name="Past Resonance"
                type="monotone"
                dataKey="historical"
                stroke={CHART_COLORS.historical}
                strokeWidth={2}
                dot={{ r: cognitiveLoad < 0.7 ? 3 : 0 }}
                activeDot={{ r: 6, strokeWidth: 0 }}
                isAnimationActive={cognitiveLoad < 0.6}
                onMouseEnter={() => handleMouseEnter('historical')}
                onMouseLeave={handleMouseLeave}
                hide={
                  hoveredItem
                    ? hoveredItem !== 'historical' && hoveredItem !== 'chart'
                    : false
                }
              />

              {/* Forecast Data Line */}
              <Line
                name="Forecast Resonance"
                type="monotone"
                dataKey="forecast"
                stroke={CHART_COLORS.forecast}
                strokeWidth={2}
                strokeDasharray="5 5"
                dot={{ r: cognitiveLoad < 0.7 ? 3 : 0 }}
                activeDot={{ r: 6, strokeWidth: 0 }}
                isAnimationActive={cognitiveLoad < 0.6}
                onMouseEnter={() => handleMouseEnter('forecast')}
                onMouseLeave={handleMouseLeave}
                hide={
                  hoveredItem
                    ? hoveredItem !== 'forecast' && hoveredItem !== 'chart'
                    : false
                }
              />

              {/* Confidence Area – rendered via gradient + upperBound */}
              {showConfidence && (
                <Line
                  name="Confidence Range"
                  dataKey="upperBound"
                  stroke="transparent"
                  fill="url(#confidenceFill)"
                  activeDot={false}
                  dot={false}
                  isAnimationActive={cognitiveLoad < 0.6}
                />
              )}

              <Brush
                dataKey="date"
                height={30}
                stroke={CHART_COLORS.grid}
                travellerWidth={10}
                tickFormatter={formatDate}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Cognitive Load Warning */}
      {cognitiveLoad > 0.7 && !error && (
        <div className="mt-4 p-3 bg-soft-yellow rounded-lg">
          <p className="font-semibold">Resonance Warning</p>
          <p>
            High cognitive load detected ({Math.round(cognitiveLoad * 100)}%).
            Consider simplifying the view.
          </p>
          <button
            onClick={() => {
              setShowConfidence(false);
              handleResetView();
            }}
            className="mt-2 px-3 py-1 bg-calm-blue text-white rounded-lg"
          >
            Hide Confidence Ranges & Reset
          </button>
        </div>
      )}

      {/* Resonance Indicator */}
      <div className="mt-4 flex items-center">
        <span className="mr-2">Resonance Stability:</span>
        <div className="flex-1 h-2 bg-soft-gray rounded-full overflow-hidden">
          <div
            className="h-full bg-calm-green transition-all duration-500"
            style={{ width: `${Math.min(100, resonanceLevel * 100)}%` }}
          />
        </div>
      </div>
    </div>
  );
};

export default DemandForecastChart;
