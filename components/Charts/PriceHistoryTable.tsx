// components/Charts/PriceHistoryTable.tsx
'use client';

import React, { useState, useCallback, useMemo } from 'react';
import GentleTitle from '../ui/GentleTitle';
import EmotionalCard from '../ui/EmotionalCard';
import ResonanceIndicator from '../ui/ResonanceIndicator';
import DogsBodLoader from '../DogsBod-i/DogsBodLoader';
import HealMonitor from '../He@l/HealMonitor';
import { useCognitiveLoad } from '../../hooks/cognitive/useCognitiveLoad';
import { useDyslexiaFont } from '../../hooks/accessibility/useDyslexiaFont';
import { formatCurrency } from '../../lib/utils';
import {
  FiArrowUp,
  FiArrowDown,
  FiChevronUp,
  FiChevronDown,
} from 'react-icons/fi';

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

interface PriceHistoryTableProps {
  data: PriceHistoryPoint[];
  currency?: string;
  title?: string;
  subtitle?: string;
  loading?: boolean;
  error?: string | null;
  resonanceLevel?: number;
  showVolatility?: boolean;
  onRowClick?: (point: PriceHistoryPoint) => void;
}

const TABLE_COLORS = {
  high: '#e74c3c',
  low: '#3498db',
  positive: '#6da05c',
  negative: '#e74c3c',
  neutral: '#4a6fa5',
  rowHighlight: '#f8f9fa',
  headerBg: '#f1f5f9',
};

// Local date formatter to replace missing formatDateString
const formatDisplayDate = (date: string) => {
  const d = new Date(date);
  if (Number.isNaN(d.getTime())) return date;
  return new Intl.DateTimeFormat('en-GB', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(d);
};

export const PriceHistoryTable = ({
  data,
  currency = 'USD',
  title = 'Price Resonance History',
  subtitle = 'Detailed view of historical travel costs',
  loading = false,
  error = null,
  resonanceLevel = 0,
  showVolatility = false,
  onRowClick,
}: PriceHistoryTableProps) => {
  const { cognitiveLoad, increaseLoad, reduceLoad } = useCognitiveLoad();
  const { isDyslexic } = useDyslexiaFont();
  const [sortConfig, setSortConfig] = useState<{
    key: keyof PriceHistoryPoint;
    direction: 'asc' | 'desc';
  } | null>(null);
  const [filter, setFilter] = useState<'all' | 'highs' | 'lows'>('all');
  const [expandedRow, setExpandedRow] = useState<string | null>(null);

  // Handle sort requests
  const requestSort = useCallback(
    (key: keyof PriceHistoryPoint) => {
      let direction: 'asc' | 'desc' = 'asc';

      if (sortConfig && sortConfig.key === key && sortConfig.direction === 'asc') {
        direction = 'desc';
      }

      setSortConfig({ key, direction });
      reduceLoad(0.05);
    },
    [sortConfig, reduceLoad],
  );

  // Reset table view
  const handleResetView = useCallback(() => {
    setSortConfig(null);
    setFilter('all');
    setExpandedRow(null);
    reduceLoad(0.15);
  }, [reduceLoad]);

  // Apply sorting
  const sortedData = useMemo(() => {
    const sortableData = [...data];

    if (sortConfig) {
      sortableData.sort((a, b) => {
        const aValue = a[sortConfig.key];
        const bValue = b[sortConfig.key];

        // Handle undefined values
        if (aValue === undefined || aValue === null) return 1;
        if (bValue === undefined || bValue === null) return -1;

        if (aValue < bValue) {
          return sortConfig.direction === 'asc' ? -1 : 1;
        }
        if (aValue > bValue) {
          return sortConfig.direction === 'asc' ? 1 : -1;
        }
        return 0;
      });
    }

    return sortableData;
  }, [data, sortConfig]);

  // Apply filtering
  const filteredData = useMemo(() => {
    if (filter === 'all') return sortedData;

    return sortedData.filter(item => {
      if (filter === 'highs') return item.isSeasonalHigh;
      if (filter === 'lows') return item.isSeasonalLow;
      return true;
    });
  }, [sortedData, filter]);

  // Get sort indicator
  const getSortIndicator = (key: keyof PriceHistoryPoint) => {
    if (!sortConfig || sortConfig.key !== key) return null;

    return sortConfig.direction === 'asc' ? (
      <FiChevronUp className="ml-1 inline" />
    ) : (
      <FiChevronDown className="ml-1 inline" />
    );
  };

  // Handle row click
  const handleRowClick = (point: PriceHistoryPoint) => {
    if (onRowClick) {
      onRowClick(point);
    }

    if (expandedRow === point.date) {
      setExpandedRow(null);
    } else {
      setExpandedRow(point.date);
      increaseLoad(0.05);
    }
  };

  // Calculate price difference from average
  const calculatePriceDifference = (price: number, average?: number) => {
    if (!average || average === 0) return 0;
    return ((price - average) / average) * 100;
  };

  return (
    <div
      className="relative bg-white rounded-lg border border-soft-gray overflow-hidden"
      style={{ maxWidth: '100%' }}
    >
      {/* He@l overlay – no props on HealMonitor */}
      <HealMonitor />
      {/* DogsBod only when loading, with valid prop shape */}
      {loading && <DogsBodLoader task="PRICE_HISTORY_LOADING" />}

      <div className="p-4 border-b border-soft-gray">
        <div className="flex flex-wrap justify-between items-start mb-2">
          <div>
            <GentleTitle className="mb-1">{title}</GentleTitle>
            {subtitle && (
              <p className={`text-soft-gray ${isDyslexic ? 'font-dyslexia' : ''}`}>
                {subtitle}
              </p>
            )}
          </div>

          <div className="flex flex-wrap gap-2 mt-2 md:mt-0">
            <div className="flex items-center border border-soft-gray rounded-lg overflow-hidden">
              <button
                onClick={() => setFilter('all')}
                className={`px-3 py-1 ${
                  filter === 'all' ? 'bg-calm-blue text-white' : 'bg-white'
                }`}
              >
                All
              </button>
              <button
                onClick={() => setFilter('highs')}
                className={`px-3 py-1 ${
                  filter === 'highs' ? 'bg-soft-red text-white' : 'bg-white'
                }`}
              >
                Highs
              </button>
              <button
                onClick={() => setFilter('lows')}
                className={`px-3 py-1 ${
                  filter === 'lows' ? 'bg-calm-blue text-white' : 'bg-white'
                }`}
              >
                Lows
              </button>
            </div>

            <button
              onClick={handleResetView}
              className="px-3 py-1 border border-soft-gray rounded-lg hover:bg-soft-white"
            >
              Reset View
            </button>
          </div>
        </div>

        <div className={`mt-3 text-sm ${isDyslexic ? 'font-dyslexia' : ''}`}>
          Showing <strong>{filteredData.length}</strong> of {data.length} records
          {filter !== 'all' && (
            <span>
              {' '}
              - Filtered by {filter === 'highs' ? 'seasonal highs' : 'seasonal lows'}
            </span>
          )}
        </div>
      </div>

      {error ? (
        <EmotionalCard className="m-4">
          <p className="text-lg">Data Resonance Disrupted</p>
          <p className="mt-2">{error}</p>
          <button
            onClick={() => reduceLoad(0.3)}
            className="mt-4 px-4 py-2 bg-calm-blue text-white rounded-lg"
          >
            Retry Connection
          </button>
        </EmotionalCard>
      ) : (
        <div className="overflow-x-auto">
          <table
            className={`w-full border-collapse ${isDyslexic ? 'font-dyslexia' : ''}`}
            aria-label="Historical price data"
          >
            <thead>
              <tr className="bg-gray-50 text-left">
                <th
                  className="p-3 border-b border-soft-gray cursor-pointer hover:bg-gray-100"
                  onClick={() => requestSort('date')}
                >
                  <div className="flex items-center">
                    Date {getSortIndicator('date')}
                  </div>
                </th>
                <th
                  className="p-3 border-b border-soft-gray cursor-pointer hover:bg-gray-100"
                  onClick={() => requestSort('price')}
                >
                  <div className="flex items-center">
                    Price {getSortIndicator('price')}
                  </div>
                </th>
                <th className="p-3 border-b border-soft-gray">
                  <div className="flex items-center">
                    <span>vs Average</span>
                    <FiArrowUp className="ml-1 text-soft-red" />
                    <FiArrowDown className="ml-1 text-calm-blue" />
                  </div>
                </th>
                {showVolatility && (
                  <th
                    className="p-3 border-b border-soft-gray cursor-pointer hover:bg-gray-100"
                    onClick={() => requestSort('volatility')}
                  >
                    <div className="flex items-center">
                      Volatility {getSortIndicator('volatility')}
                    </div>
                  </th>
                )}
                <th className="p-3 border-b border-soft-gray">Seasonal Pattern</th>
              </tr>
            </thead>
            <tbody>
              {filteredData.length === 0 ? (
                <tr>
                  <td
                    colSpan={showVolatility ? 5 : 4}
                    className="p-8 text-center text-soft-gray"
                  >
                    No matching records found
                  </td>
                </tr>
              ) : (
                filteredData.map((point, index) => {
                  const diffFromAvg = point.averagePrice
                    ? calculatePriceDifference(point.price, point.averagePrice)
                    : 0;

                  const isExpanded = expandedRow === point.date;

                  return (
                    <React.Fragment key={point.date}>
                      <tr
                        className={`
                          border-b border-soft-gray
                          ${index % 2 === 0 ? 'bg-white' : 'bg-soft-white'}
                          ${point.isSeasonalHigh ? 'hover:bg-red-50' : ''}
                          ${point.isSeasonalLow ? 'hover:bg-blue-50' : ''}
                          ${
                            isExpanded
                              ? 'bg-blue-50'
                              : 'cursor-pointer hover:bg-gray-50'
                          }
                        `}
                        onClick={() => handleRowClick(point)}
                        aria-expanded={isExpanded}
                      >
                        <td className="p-3">
                          <div className="font-medium">
                            {formatDisplayDate(point.date)}
                          </div>
                        </td>
                        <td className="p-3">
                          <div className="font-semibold">
                            {formatCurrency(point.price, currency)}
                          </div>
                          {point.minPrice !== undefined &&
                            point.maxPrice !== undefined && (
                              <div className="mt-1 text-xs text-soft-gray">
                                {formatCurrency(point.minPrice, currency)} -{' '}
                                {formatCurrency(point.maxPrice, currency)}
                              </div>
                            )}
                        </td>
                        <td className="p-3">
                          {point.averagePrice !== undefined ? (
                            <div className="flex items-center">
                              {diffFromAvg >= 0 ? (
                                <FiArrowUp className="mr-1 text-soft-red" />
                              ) : (
                                <FiArrowDown className="mr-1 text-calm-blue" />
                              )}
                              <span
                                className={
                                  diffFromAvg >= 0
                                    ? 'text-soft-red'
                                    : 'text-calm-blue'
                                }
                              >
                                {Math.abs(Math.round(diffFromAvg))}%
                              </span>
                              <div className="ml-2 text-xs text-soft-gray">
                                ({formatCurrency(point.averagePrice, currency)})
                              </div>
                            </div>
                          ) : (
                            <span className="text-soft-gray">N/A</span>
                          )}
                        </td>
                        {showVolatility && (
                          <td className="p-3">
                            {point.volatility !== undefined ? (
                              <div className="flex items-center">
                                <div className="w-16 rounded-full bg-gray-200 h-2">
                                  <div
                                    className="h-2 rounded-full bg-calm-green"
                                    style={{
                                      width: `${Math.min(
                                        100,
                                        point.volatility * 100,
                                      )}%`,
                                    }}
                                  />
                                </div>
                                <span className="ml-2">
                                  {Math.round(point.volatility * 100)}%
                                </span>
                              </div>
                            ) : (
                              <span className="text-soft-gray">N/A</span>
                            )}
                          </td>
                        )}
                        <td className="p-3">
                          {point.isSeasonalHigh ? (
                            <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800">
                              Seasonal High
                            </span>
                          ) : point.isSeasonalLow ? (
                            <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                              Value Opportunity
                            </span>
                          ) : (
                            <span className="text-soft-gray">Typical</span>
                          )}
                        </td>
                      </tr>

                      {/* Expanded row details */}
                      {isExpanded && (
                        <tr className="border-b border-soft-gray bg-blue-50">
                          <td
                            colSpan={showVolatility ? 5 : 4}
                            className="p-4"
                          >
                            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                              <div>
                                <h4 className="mb-2 font-semibold">
                                  Resonance Insights
                                </h4>

                                {point.isSeasonalHigh ? (
                                  <p className="text-soft-red">
                                    <strong>Peak Season:</strong> Prices are
                                    highest during this period. Consider
                                    traveling just before or after for better
                                    deals.
                                  </p>
                                ) : point.isSeasonalLow ? (
                                  <p className="text-calm-blue">
                                    <strong>Value Opportunity:</strong> Prices
                                    are at seasonal lows. Great time to book for
                                    budget-conscious travelers.
                                  </p>
                                ) : (
                                  <p>
                                    <strong>Typical Pricing:</strong> Prices are
                                    within normal seasonal ranges. Good time to
                                    book with moderate savings potential.
                                  </p>
                                )}

                                {point.volatility !== undefined &&
                                  showVolatility && (
                                    <p className="mt-2">
                                      <strong>Price Volatility:</strong>
                                      {` ${Math.round(
                                        point.volatility * 100,
                                      )}% - `}
                                      {point.volatility > 0.3
                                        ? 'High fluctuation, monitor prices closely'
                                        : point.volatility > 0.15
                                        ? 'Moderate fluctuation, typical seasonal patterns'
                                        : 'Stable prices, predictable booking environment'}
                                    </p>
                                  )}
                              </div>

                              <div>
                                <h4 className="mb-2 font-semibold">
                                  Price Context
                                </h4>

                                <div className="grid grid-cols-2 gap-2">
                                  {point.minPrice !== undefined && (
                                    <div className="bg-white p-2 rounded border border-soft-gray">
                                      <div className="text-xs text-soft-gray">
                                        Min Price
                                      </div>
                                      <div className="font-semibold">
                                        {formatCurrency(
                                          point.minPrice,
                                          currency,
                                        )}
                                      </div>
                                    </div>
                                  )}

                                  {point.maxPrice !== undefined && (
                                    <div className="bg-white p-2 rounded border border-soft-gray">
                                      <div className="text-xs text-soft-gray">
                                        Max Price
                                      </div>
                                      <div className="font-semibold">
                                        {formatCurrency(
                                          point.maxPrice,
                                          currency,
                                        )}
                                      </div>
                                    </div>
                                  )}

                                  {point.averagePrice !== undefined && (
                                    <div className="bg-white p-2 rounded border border-soft-gray">
                                      <div className="text-xs text-soft-gray">
                                        Average Price
                                      </div>
                                      <div className="font-semibold">
                                        {formatCurrency(
                                          point.averagePrice,
                                          currency,
                                        )}
                                      </div>
                                    </div>
                                  )}

                                  <div className="bg-white p-2 rounded border border-soft-gray">
                                    <div className="text-xs text-soft-gray">
                                      Current Price
                                    </div>
                                    <div className="font-semibold">
                                      {formatCurrency(point.price, currency)}
                                    </div>
                                  </div>
                                </div>

                                {diffFromAvg !== 0 &&
                                  point.averagePrice !== undefined && (
                                    <div
                                      className={`mt-3 p-2 rounded ${
                                        diffFromAvg > 0
                                          ? 'bg-red-50 text-red-800'
                                          : 'bg-blue-50 text-blue-800'
                                      }`}
                                    >
                                      {diffFromAvg > 0 ? (
                                        <p>
                                          <strong>
                                            {Math.abs(
                                              Math.round(diffFromAvg),
                                            )}
                                            % above average
                                          </strong>{' '}
                                          - Prices are higher than typical for
                                          this period
                                        </p>
                                      ) : (
                                        <p>
                                          <strong>
                                            {Math.abs(
                                              Math.round(diffFromAvg),
                                            )}
                                            % below average
                                          </strong>{' '}
                                          - Prices are lower than typical for
                                          this period
                                        </p>
                                      )}
                                    </div>
                                  )}
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Cognitive Load Warning */}
      {cognitiveLoad > 0.7 && !error && (
        <div className="p-3 bg-soft-yellow border-t border-soft-gray">
          <p className="font-semibold">Resonance Warning</p>
          <p>
            High cognitive load detected ({Math.round(cognitiveLoad * 100)}%).
            Consider simplifying the view.
          </p>
          <div className="flex gap-2 mt-2">
            <button
              onClick={() => setFilter('all')}
              className="px-3 py-1 bg-white border border-soft-gray rounded-lg"
            >
              Clear Filters
            </button>
            <button
              onClick={() => setExpandedRow(null)}
              className="px-3 py-1 bg-white border border-soft-gray rounded-lg"
            >
              Collapse All
            </button>
            <button
              onClick={() => reduceLoad(0.2)}
              className="px-3 py-1 bg-calm-blue text-white rounded-lg"
            >
              Take a Break
            </button>
          </div>
        </div>
      )}

      {/* Resonance Indicator – props trimmed to match component type */}
      <div className="p-4 border-t border-soft-gray">
        <div className="flex items-center gap-3">
          <ResonanceIndicator size="compact" />
          <div className="text-sm text-soft-gray">
            <div className="font-semibold">Data Resonance</div>
            <div>
              {resonanceLevel > 0.8
                ? 'Strong historical pattern reliability'
                : resonanceLevel > 0.5
                ? 'Moderate pattern reliability'
                : 'Limited pattern recognition'}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PriceHistoryTable;
