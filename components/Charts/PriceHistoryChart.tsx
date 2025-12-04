// components/Charts/PriceHistoryChart.tsx
import React, { useState, useCallback, useMemo, useRef, ReactNode } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  Brush,
  ReferenceArea
} from 'recharts';
import type { TooltipProps } from 'recharts';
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
type PriceHistoryPoint = {
  date: string;
  price: number;
  averagePrice?: number;
  minPrice?: number;
  maxPrice?: number;
  isSeasonalLow?: boolean;
  isSeasonalHigh?: boolean;
  volatility?: number;
};

interface PriceHistoryChartProps {
  data: PriceHistoryPoint[];
  currency?: string;
  title?: string;
  subtitle?: string;
  loading?: boolean;
  error?: string | null;
  timeframe?: 'daily' | 'weekly' | 'monthly';
  resonanceLevel?: number;
  showAverage?: boolean;
  showVolatility?: boolean;
  onTimeframeChange?: (timeframe: 'daily' | 'weekly' | 'monthly') => void;
  onDataPointHover?: (point: PriceHistoryPoint | null) => void;
}

const CHART_COLORS = {
  price: '#4a6fa5', // Calm blue
  average: '#6da05c', // Calm green
  minMax: 'rgba(106, 168, 79, 0.15)',
  high: '#e74c3c',
  low: '#3498db',
  grid: '#e0e0e0',
  text: '#333333',
  background: '#ffffff',
  error: '#e74c3c'
};

type PriceHistoryTooltipProps = TooltipProps<number, string> & {
  currency: string;
  showAverage: boolean;
  showVolatility: boolean;
  isDyslexic: boolean;
  cognitiveLoad: number;
  formatDate: (date: string) => string;
};

const PriceHistoryTooltip: React.FC<PriceHistoryTooltipProps> = ({
  active,
  payload,
  currency,
  showAverage,
  showVolatility,
  isDyslexic,
  cognitiveLoad,
}) => {
  if (!active || !payload || payload.length === 0 || cognitiveLoad > 0.8) {
    return null;
  }

  const rawPoint = payload[0]?.payload as PriceHistoryPoint | undefined;
  if (!rawPoint) return null;

  const point = rawPoint;

  return (
    <div
      className={`p-4 bg-white border border-soft-gray rounded-lg shadow-lg min-w-[200px] ${
        isDyslexic ? 'font-dyslexia' : ''
      }`}
    >
      <p className="font-semibold">
        {point.date}
      </p>

      <p className="mt-2">
        <span className="block text-sm text-soft-gray">Price:</span>
        <strong style={{ color: CHART_COLORS.price }}>
          {formatCurrency(point.price, currency)}
        </strong>
      </p>

      {showAverage && point.averagePrice !== undefined && (
        <p className="mt-1">
          <span className="block text-sm text-soft-gray">Average:</span>
          <strong style={{ color: CHART_COLORS.average }}>
            {formatCurrency(point.averagePrice, currency)}
          </strong>
        </p>
      )}

      {point.minPrice !== undefined && point.maxPrice !== undefined && (
        <p className="mt-1">
          <span className="block text-sm text-soft-gray">Range:</span>
          {formatCurrency(point.minPrice, currency)} -{' '}
          {formatCurrency(point.maxPrice, currency)}
        </p>
      )}

      {showVolatility && point.volatility !== undefined && (
        <p className="mt-1">
          <span className="block text-sm text-soft-gray">Volatility:</span>
          <strong>{Math.round(point.volatility * 100)}%</strong>
        </p>
      )}

      {point.isSeasonalHigh && (
        <p className="mt-2 text-soft-red font-semibold">Seasonal High</p>
      )}

      {point.isSeasonalLow && (
        <p className="mt-2 text-calm-blue font-semibold">Seasonal Low</p>
      )}
    </div>
  );
};

// Main component
export const PriceHistoryChart = ({
  data,
  currency = 'USD',
  title = 'Price Resonance History',
  subtitle = 'Historical travel cost patterns',
  loading = false,
  error = null,
  timeframe = 'weekly',
  resonanceLevel = 0,
  showAverage = true,
  showVolatility = false,
  onTimeframeChange,
  onDataPointHover
}: PriceHistoryChartProps) => {
  const { cognitiveLoad, increaseLoad, reduceLoad } = useCognitiveLoad();
  const { isDyslexic } = useDyslexiaFont();
  const { emotionalState } = useEmotionalResonance();
  const [hoveredItem, setHoveredItem] = useState<string | null>(null);
  const [activePoint, setActivePoint] = useState<PriceHistoryPoint | null>(null);
  const [zoomArea, setZoomArea] = useState<{ startIndex: number; endIndex: number } | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  
  // Handle chart resize with cognitive load awareness
  const { width } = useResizeObserver(containerRef, {
    onResize: () => increaseLoad(0.05),
    onResizeEnd: () => reduceLoad(0.05)
  });

  // Reset chart view
  function handleResetView() {
    setZoomArea(null);
    if (containerRef.current) {
      const brush = containerRef.current.querySelector('.recharts-brush');
      if (brush) {
        brush.dispatchEvent(new Event('mousedown', { bubbles: true }));
      }
    }
    reduceLoad(0.15);
  }

  // Explain volatility
  function handleExplainVolatility() {
    if (cognitiveLoad < 0.7) {
      // Accessible, simple explanation
      alert(
        'Volatility shows how much prices change over time. High volatility means prices move a lot; low volatility means they stay fairly steady. Both can create chances to save money if you time your booking carefully.'
      );
    }
    reduceLoad(0.05);
  }
  
  // Voice navigation commands – adapt to UseVoiceNavigationOptions shape
  useVoiceNav({
    commands: [
      { command: 'show average', callback: () => reduceLoad(0.05) },
      { command: 'hide average', callback: () => reduceLoad(0.05) },
      { command: 'reset view', callback: handleResetView },
      { command: 'explain volatility', callback: handleExplainVolatility }
    ]
  } as any);

  // Format date based on timeframe
  const formatDate = useCallback((date: string) => {
    const d = new Date(date);
    switch(timeframe) {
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

  // Custom tooltip content adapter
  const tooltipContent = useCallback(
    (tooltipProps: TooltipProps<number, string>) => (
      <PriceHistoryTooltip
        {...tooltipProps}
        currency={currency}
        showAverage={showAverage}
        showVolatility={showVolatility}
        isDyslexic={isDyslexic}
        cognitiveLoad={cognitiveLoad}
        formatDate={formatDate}
      />
    ),
    [currency, showAverage, showVolatility, isDyslexic, cognitiveLoad, formatDate]
  );

  // Handle timeframe change
  const handleTimeframeChange = (newTimeframe: 'daily' | 'weekly' | 'monthly') => {
    if (onTimeframeChange) {
      onTimeframeChange(newTimeframe);
      reduceLoad(0.1);
    }
  };

  // Handle point hover
  const handlePointHover = (point: PriceHistoryPoint | null) => {
    setActivePoint(point);
    if (onDataPointHover) {
      onDataPointHover(point);
    }
  };

  // Calculate domain for YAxis
  const calculateDomain = () => {
    let values = data.map(d => d.price);
    
    if (showAverage) {
      values = [...values, ...data.map(d => d.averagePrice || 0)];
    }
    
    if (zoomArea) {
      const zoomedData = data.slice(zoomArea.startIndex, zoomArea.endIndex + 1);
      values = zoomedData.map(d => d.price);
      if (showAverage) {
        values = [...values, ...zoomedData.map(d => d.averagePrice || 0)];
      }
    }
    
    if (values.length === 0) return [0, 1000];
    
    const min = Math.min(...values);
    const max = Math.max(...values);
    const padding = (max - min) * 0.1;
    
    return [Math.max(0, min - padding), Math.ceil(max + padding)];
  };

  // Find seasonal highs and lows
  const seasonalMarkers = useMemo(() => {
    if (cognitiveLoad > 0.7) return { highs: [] as PriceHistoryPoint[], lows: [] as PriceHistoryPoint[] };
    
    const highs: PriceHistoryPoint[] = [];
    const lows: PriceHistoryPoint[] = [];
    
    for (let i = 1; i < data.length - 1; i++) {
      const prev = data[i - 1].price;
      const current = data[i].price;
      const next = data[i + 1].price;
      
      if (current > prev && current > next) {
        highs.push(data[i]);
      } else if (current < prev && current < next) {
        lows.push(data[i]);
      }
    }
    
    return { highs, lows };
  }, [data, cognitiveLoad]);

  // Handle brush change
  const handleBrushChange = (newZoomArea: { startIndex?: number; endIndex?: number } | null | undefined) => {
    if (newZoomArea && typeof newZoomArea.startIndex === 'number' && typeof newZoomArea.endIndex === 'number') {
      setZoomArea({
        startIndex: newZoomArea.startIndex,
        endIndex: newZoomArea.endIndex
      });
    } else {
      setZoomArea(null);
    }
    reduceLoad(0.1);
  };

  // Adjust colors based on emotional state
  const getChartColors = () => {
    if (emotionalState === 'anxious') {
      return {
        ...CHART_COLORS,
        price: '#5d8aa8', // Softer blue
        average: '#5a9e5a' // Softer green
      };
    }
    return CHART_COLORS;
  };

  const colors = getChartColors();
  const yDomain = calculateDomain();

  if (loading) {
    return (
      <EmotionalCard className="my-8">
        <DogsBodLoader />
        <p className="mt-2">We&apos;re gently tracing recent price patterns for you...</p>
      </EmotionalCard>
    );
  }

  return (
    <div 
      ref={containerRef}
      className="relative p-4 bg-white rounded-lg border border-soft-gray"
      style={{ maxWidth: '100%' }}
    >
      {/* Heal + background loader – props removed to satisfy HealPanelProps / DogsBodIPanelProps */}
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
            <LineChart
              data={data}
              margin={{ top: 20, right: 30, left: 20, bottom: 50 }}
              onMouseMove={(state) => {
                if (state && state.activePayload && state.activePayload[0]?.payload) {
                  handlePointHover(state.activePayload[0]?.payload as PriceHistoryPoint);
                }
              }}
              onMouseLeave={() => handlePointHover(null)}
            >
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
                content={tooltipContent}
                isAnimationActive={cognitiveLoad < 0.7}
              />
              
              <Legend 
                verticalAlign="top" 
                height={40}
                wrapperStyle={{ paddingBottom: '10px' }}
              />
              
              {/* Price Line */}
              <Line
                name="Price"
                type="monotone"
                dataKey="price"
                stroke={colors.price}
                strokeWidth={2}
                dot={{ r: cognitiveLoad < 0.7 ? 3 : 0 }}
                activeDot={{ r: 6, strokeWidth: 0 }}
                isAnimationActive={cognitiveLoad < 0.6}
                onMouseEnter={() => setHoveredItem('price')}
                onMouseLeave={() => setHoveredItem(null)}
              />
              
              {/* Average Price Line */}
              {showAverage && (
                <Line
                  name="Average Price"
                  type="monotone"
                  dataKey="averagePrice"
                  stroke={colors.average}
                  strokeWidth={2}
                  strokeDasharray="5 5"
                  dot={false}
                  activeDot={{ r: 6, strokeWidth: 0 }}
                  isAnimationActive={cognitiveLoad < 0.6}
                  onMouseEnter={() => setHoveredItem('average')}
                  onMouseLeave={() => setHoveredItem(null)}
                />
              )}
              
              {/* Seasonal High Indicators */}
              {seasonalMarkers.highs.map((high, index) => (
                <ReferenceArea
                  key={`high-${index}`}
                  x1={high.date}
                  fill={colors.high}
                  fillOpacity={0.1}
                  label={{
                    value: 'High', 
                    position: 'top',
                    fill: colors.high,
                    fontSize: 10
                  }}
                />
              ))}
              
              {/* Seasonal Low Indicators */}
              {seasonalMarkers.lows.map((low, index) => (
                <ReferenceArea
                  key={`low-${index}`}
                  x1={low.date}
                  fill={colors.low}
                  fillOpacity={0.1}
                  label={{
                    value: 'Low', 
                    position: 'bottom',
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
                onChange={handleBrushChange}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
      
      {/* Active Point Insights */}
      {activePoint && cognitiveLoad < 0.7 && (
        <div className={`mt-4 p-4 bg-soft-white rounded-lg border border-soft-gray ${isDyslexic ? 'font-dyslexia' : ''}`}>
          <h3 className="font-semibold mb-2">Resonance Insights</h3>
          
          {activePoint.isSeasonalHigh && (
            <p className="text-soft-red">
              <strong>Seasonal High:</strong> Prices peak during this period. 
              Consider traveling just before or after for better deals.
            </p>
          )}
          
          {activePoint.isSeasonalLow && (
            <p className="text-calm-blue">
              <strong>Value Opportunity:</strong> Prices are at seasonal lows. 
              Great time to book for budget-conscious travelers.
            </p>
          )}
          
          {activePoint.volatility !== undefined && showVolatility && (
            <p>
              <strong>Price Volatility:</strong> 
              {` ${Math.round(activePoint.volatility * 100)}% - `}
              {activePoint.volatility > 0.4 
                ? 'Expect bigger swings in price; timing matters more.' 
                : 'Prices are fairly steady; you have more flexibility.'}
            </p>
          )}
        </div>
      )}
      
      {/* Resonance Indicator */}
      <div className="mt-4">
        <ResonanceIndicator 
          level={resonanceLevel}
          label="Price Resonance"
          description={
            hoveredItem === 'price'
              ? 'Live prices mapped over time.'
              : hoveredItem === 'average'
              ? 'Smoothed average to help you see trend direction.'
              : 'Shows how stable or volatile prices have been.'
          }
        />
      </div>
    </div>
  );
};

export default PriceHistoryChart;
