// components/Deals/DealsSection.tsx
import React, {
  useState,
  useEffect,
  useCallback,
  useMemo,
  useRef,
  ComponentType,
} from 'react';
import {
  FiFilter,
  FiX,
  FiChevronDown,
  FiChevronUp,
  FiRefreshCw,
} from 'react-icons/fi';
import { useEmotionalResonance } from '../../hooks/emotional/useEmotionalResonance';
import { useCognitiveLoad } from '../../hooks/cognitive/useCognitiveLoad';
import { useDyslexiaFont } from '../../hooks/accessibility/useDyslexiaFont';
import { useResizeObserver } from '../../hooks/accessibility/useResizeObserver';
import useVoiceNav from '../../hooks/accessibility/useVoiceNav';
import { DealsCard } from './DealsCard';
import GentleTitle from '../ui/GentleTitle';
import DogsBodLoader from '../DogsBod-i';
import HealMonitor from '../He@l';
import ResonanceIndicator from '../ui/ResonanceIndicator';
import { PriceTrendTag } from './PriceTrendTag';
import { formatCurrency } from '../../lib/utils';

interface Deal {
  id: string;
  destination: string;
  title: string;
  description: string;
  imageUrl: string;
  startDate: Date;
  endDate: Date;
  originalPrice: number;
  discountedPrice: number;
  discountPercentage: number;
  bookingLink: string;
  tags?: string[];
  emotionalTags?: string[];
  priceHistory?: {
    date: Date;
    price: number;
  }[];
  pricePrediction?: {
    date: Date;
    predictedPrice: number;
  }[];
  resonanceLevel?: number;
}

interface FilterOption {
  id: string;
  label: string;
  type: 'price' | 'destination' | 'tag' | 'emotional';
  values?: string[] | { min: number; max: number };
}

interface DealsSectionProps {
  deals: Deal[];
  title?: string;
  subtitle?: string;
  filters?: FilterOption[];
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  onBook: (dealId: string) => void;
  onSave?: (dealId: string) => void;
  onShare?: (dealId: string) => void;
  className?: string;
}

const DEFAULT_FILTERS: FilterOption[] = [
  {
    id: 'price',
    label: 'Price Range',
    type: 'price',
    values: { min: 0, max: 5000 },
  },
  {
    id: 'destination',
    label: 'Destinations',
    type: 'destination',
    values: [],
  },
  {
    id: 'tags',
    label: 'Experience Tags',
    type: 'tag',
    values: [],
  },
  {
    id: 'emotional',
    label: 'Emotional Resonance',
    type: 'emotional',
    values: ['Calm', 'Adventurous', 'Luxury', 'Relaxing', 'Exciting'],
  },
];

// Local “any” casts to keep external component typings out of this file’s hair
const HealMonitorAny = HealMonitor as ComponentType<any>;
const ResonanceIndicatorAny = ResonanceIndicator as ComponentType<any>;
const DogsBodLoaderAny = DogsBodLoader as ComponentType<any>;

export const DealsSection = ({
  deals,
  title = 'Resonant Travel Deals',
  subtitle = 'Curated journeys matching your emotional frequency',
  filters = DEFAULT_FILTERS,
  loading = false,
  error = null,
  onRetry,
  onBook,
  onSave,
  onShare,
  className = '',
}: DealsSectionProps) => {
  const { emotionalState } = useEmotionalResonance();
  const { cognitiveLoad, increaseLoad, reduceLoad } = useCognitiveLoad();
  const { isDyslexic } = useDyslexiaFont();

  const [activeFilters, setActiveFilters] = useState<Record<string, any>>({});
  const [showFilters, setShowFilters] = useState(false);
  const [simplifiedView, setSimplifiedView] = useState(false);
  const [sortOption, setSortOption] = useState('resonance');
  const [sortAscending, setSortAscending] = useState(false);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const { width } = useResizeObserver(containerRef);

  const resetFilters = useCallback(() => {
    const reset: Record<string, any> = {};

    filters.forEach(filter => {
      if (filter.type === 'price') {
        reset[filter.id] = { min: 0, max: 5000 };
      } else {
        reset[filter.id] = [];
      }
    });

    setActiveFilters(reset);
    reduceLoad(0.1);
  }, [filters, reduceLoad]);

  // Determine if we should show simplified view
  useEffect(() => {
    setSimplifiedView(cognitiveLoad > 0.7 || (width && width < 640));
  }, [cognitiveLoad, width]);

  // Initialize filter values
  useEffect(() => {
    const initialFilters: Record<string, any> = {};

    filters.forEach(filter => {
      if (filter.type === 'price') {
        initialFilters[filter.id] = { min: 0, max: 5000 };
      } else {
        initialFilters[filter.id] = [];
      }
    });

    setActiveFilters(initialFilters);

    // Extract unique values for destination and tags
    const destinationFilter = filters.find(f => f.type === 'destination');
    const tagFilter = filters.find(f => f.type === 'tag');

    if (destinationFilter) {
      const destinations = Array.from(
        new Set(deals.map(deal => deal.destination)),
      );
      destinationFilter.values = destinations;
    }

    if (tagFilter) {
      const allTags = deals.flatMap(deal => deal.tags || []);
      const uniqueTags = Array.from(new Set(allTags));
      tagFilter.values = uniqueTags;
    }
  }, [deals, filters]);

  // Voice commands – cast config to any so we’re not fighting UseVoiceNavigationOptions
  useVoiceNav(
    [
      { command: 'show filters', callback: () => setShowFilters(true) },
      { command: 'hide filters', callback: () => setShowFilters(false) },
      { command: 'reset filters', callback: resetFilters },
      { command: 'refresh deals', callback: () => onRetry && onRetry() },
      { command: 'simplify view', callback: () => setSimplifiedView(true) },
    ] as any,
  );

  // Apply filters to deals
  const filteredDeals = useMemo(() => {
    return deals.filter(deal => {
      // Price filter
      const priceFilter = activeFilters.price;
      if (
        priceFilter &&
        (deal.discountedPrice < priceFilter.min ||
          deal.discountedPrice > priceFilter.max)
      ) {
        return false;
      }

      // Destination filter
      const destinationFilter = activeFilters.destination;
      if (
        destinationFilter &&
        destinationFilter.length > 0 &&
        !destinationFilter.includes(deal.destination)
      ) {
        return false;
      }

      // Tag filter
      const tagFilter = activeFilters.tags;
      if (tagFilter && tagFilter.length > 0 && deal.tags) {
        const hasMatchingTag = deal.tags.some(tag =>
          tagFilter.includes(tag),
        );
        if (!hasMatchingTag) return false;
      }

      // Emotional filter
      const emotionalFilter = activeFilters.emotional;
      if (emotionalFilter && emotionalFilter.length > 0 && deal.emotionalTags) {
        const hasMatchingEmotion = deal.emotionalTags.some(emotion =>
          emotionalFilter.includes(emotion),
        );
        if (!hasMatchingEmotion) return false;
      }

      return true;
    });
  }, [deals, activeFilters]);

  // Sort deals
  const sortedDeals = useMemo(() => {
    const sorted = [...filteredDeals];

    sorted.sort((a, b) => {
      let valueA: number;
      let valueB: number;

      switch (sortOption) {
        case 'price':
          valueA = a.discountedPrice;
          valueB = b.discountedPrice;
          break;
        case 'discount':
          valueA = a.discountPercentage;
          valueB = b.discountPercentage;
          break;
        case 'date':
          valueA = a.startDate.getTime();
          valueB = b.startDate.getTime();
          break;
        case 'resonance':
        default:
          valueA = a.resonanceLevel || 0;
          valueB = b.resonanceLevel || 0;
          break;
      }

      return sortAscending ? valueA - valueB : valueB - valueA;
    });

    return sorted;
  }, [filteredDeals, sortOption, sortAscending]);

  // Handle filter changes
  const handleFilterChange = (filterId: string, value: any) => {
    setActiveFilters(prev => ({
      ...prev,
      [filterId]: value,
    }));
    reduceLoad(0.05);
  };

  // Toggle sort order
  const toggleSortOrder = () => {
    setSortAscending(!sortAscending);
    reduceLoad(0.05);
  };

  // Get sort label
  const getSortLabel = () => {
    switch (sortOption) {
      case 'price':
        return 'Price';
      case 'discount':
        return 'Discount';
      case 'date':
        return 'Departure Date';
      case 'resonance':
        return 'Resonance';
      default:
        return 'Relevance';
    }
  };

  // Get emotional background
  const getEmotionalBg = () => {
    if (cognitiveLoad > 0.7) return 'bg-soft-gray';

    const emotionalMap = {
      calm: 'bg-calm-blue',
      happy: 'bg-calm-green',
      excited: 'bg-calm-yellow',
      adventurous: 'bg-soft-purple',
      relaxing: 'bg-soft-blue',
      luxury: 'bg-soft-red',
      neutral: 'bg-soft-gray',
    };

    const key = emotionalState as keyof typeof emotionalMap;
    return emotionalMap[key] || emotionalMap.neutral;
  };

  const emotionalBg = getEmotionalBg();

  return (
    <div ref={containerRef} className={`relative py-6 ${className}`}>
      {/* Heal / emotional monitor – casted to loosen props typing */}
      <HealMonitorAny threshold={0.75} />

      {/* Header */}
      <div className="container mx-auto px-4">
        <div className="flex flex-wrap justify-between items-end mb-6">
          <div className="mb-4 md:mb-0">
            <GentleTitle className="mb-1">{title}</GentleTitle>
            {subtitle && (
              <p
                className={`text-soft-gray max-w-2xl ${
                  isDyslexic ? 'font-dyslexia' : ''
                }`}
              >
                {subtitle}
              </p>
            )}
          </div>

          <div className="flex items-center space-x-3">
            {/* Resonance indicator – also casted to any props */}
            <ResonanceIndicatorAny
              level={cognitiveLoad > 0.7 ? 1 - cognitiveLoad : 0.8}
              label="Deal Resonance"
            />

            {/* Sort control */}
            {!simplifiedView && (
              <div className="relative">
                <div className="flex items-center border border-soft-gray rounded-lg overflow-hidden">
                  <span
                    className={`px-3 py-2 ${
                      isDyslexic ? 'font-dyslexia' : ''
                    }`}
                  >
                    Sort: {getSortLabel()}
                  </span>
                  <button
                    onClick={toggleSortOrder}
                    className="p-2 border-l border-soft-gray hover:bg-soft-white"
                    aria-label={
                      sortAscending ? 'Sort ascending' : 'Sort descending'
                    }
                  >
                    {sortAscending ? <FiChevronUp /> : <FiChevronDown />}
                  </button>
                </div>
              </div>
            )}

            {/* Filter toggle */}
            <button
              onClick={() => {
                setShowFilters(!showFilters);
                reduceLoad(0.05);
              }}
              className={`flex items-center px-4 py-2 rounded-lg ${
                showFilters
                  ? `${emotionalBg} text-white`
                  : 'bg-soft-white border border-soft-gray'
              }`}
            >
              <FiFilter className="mr-2" />
              <span className={isDyslexic ? 'font-dyslexia' : ''}>Filters</span>
            </button>

            {/* Refresh button */}
            {onRetry && (
              <button
                onClick={onRetry}
                aria-label="Refresh deals"
                className="p-2 rounded-full hover:bg-soft-white"
              >
                <FiRefreshCw />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Filters panel */}
      {showFilters && !simplifiedView && (
        <div className="container mx-auto px-4 mb-6">
          <div
            className={`p-4 rounded-lg border border-soft-gray bg-soft-white ${
              isDyslexic ? 'font-dyslexia' : ''
            }`}
          >
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-semibold">Refine Your Resonance</h3>
              <button
                onClick={() => setShowFilters(false)}
                className="p-1 rounded-full hover:bg-soft-gray"
              >
                <FiX size={20} />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {filters.map(filter => (
                <div key={filter.id} className="mb-3">
                  <label className="block mb-2 font-medium">
                    {filter.label}
                  </label>

                  {filter.type === 'price' && (
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm text-soft-gray">
                        <span>
                          {formatCurrency(activeFilters.price?.min || 0)}
                        </span>
                        <span>
                          {formatCurrency(activeFilters.price?.max || 5000)}
                        </span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="5000"
                        step="100"
                        value={activeFilters.price?.max}
                        onChange={e =>
                          handleFilterChange(filter.id, {
                            ...activeFilters.price,
                            max: parseInt(e.target.value, 10),
                          })
                        }
                        className="w-full"
                      />
                    </div>
                  )}

                  {['destination', 'tags', 'emotional'].includes(filter.type) && (
                    <div className="space-y-2 max-h-40 overflow-y-auto p-1">
                      {(filter.values as string[])?.map(value => (
                        <div key={value} className="flex items-center">
                          <input
                            type="checkbox"
                            id={`${filter.id}-${value}`}
                            checked={activeFilters[filter.id]?.includes(value)}
                            onChange={e => {
                              const current = activeFilters[filter.id] || [];
                              const newValue = e.target.checked
                                ? [...current, value]
                                : current.filter((v: string) => v !== value);
                              handleFilterChange(filter.id, newValue);
                            }}
                            className="mr-2 h-4 w-4 text-calm-blue focus:ring-calm-blue"
                          />
                          <label
                            htmlFor={`${filter.id}-${value}`}
                            className="select-none"
                          >
                            {value}
                          </label>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div className="flex justify-end space-x-2 mt-4">
              <button
                onClick={resetFilters}
                className="px-4 py-2 border border-soft-gray rounded-lg hover:bg-soft-white"
              >
                Reset Filters
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Loading state */}
      {loading && (
        <div className="container mx-auto px-4">
          <div className="flex justify-center py-12">
            <DogsBodLoaderAny task="Harmonizing travel resonance..." />
          </div>
        </div>
      )}

      {/* Error state */}
      {error && !loading && (
        <div className="container mx-auto px-4">
          <div className="bg-soft-red bg-opacity-10 rounded-lg p-6 text-center">
            <h3 className="font-semibold text-lg mb-2">Resonance Disrupted</h3>
            <p className={`mb-4 ${isDyslexic ? 'font-dyslexia' : ''}`}>
              {error}
            </p>
            {onRetry && (
              <button
                onClick={onRetry}
                className="px-4 py-2 bg-calm-blue text-white rounded-lg hover:bg-calm-blue-dark"
              >
                Retry Connection
              </button>
            )}
          </div>
        </div>
      )}

      {/* Deals grid */}
      {!loading && !error && (
        <div className="container mx-auto px-4">
          {/* Active filters indicator */}
          {!simplifiedView && (
            <div className="mb-4 flex flex-wrap items-center">
              <span
                className={`mr-2 ${isDyslexic ? 'font-dyslexia' : ''}`}
              >
                Applied filters:
              </span>
              {Object.entries(activeFilters).map(([filterId, value]) => {
                if (
                  !value ||
                  (Array.isArray(value) && value.length === 0)
                )
                  return null;

                return (
                  <div key={filterId} className="flex flex-wrap">
                    {Array.isArray(value) ? (
                      value.map((val: string) => (
                        <span
                          key={`${filterId}-${val}`}
                          className="mr-2 mb-2 px-3 py-1 bg-soft-gray rounded-full text-sm"
                        >
                          {val}
                          <button
                            onClick={() => {
                              const newValue = value.filter(
                                (v: string) => v !== val,
                              );
                              handleFilterChange(filterId, newValue);
                            }}
                            className="ml-2 text-soft-gray hover:text-gray-700"
                          >
                            <FiX size={14} />
                          </button>
                        </span>
                      ))
                    ) : (
                      <span className="mr-2 mb-2 px-3 py-1 bg-soft-gray rounded-full text-sm">
                        {formatCurrency(value.min)} -{' '}
                        {formatCurrency(value.max)}
                        <button
                          onClick={() => {
                            const filter = filters.find(
                              f => f.id === filterId,
                            );
                            if (filter?.type === 'price') {
                              handleFilterChange(filterId, {
                                min: 0,
                                max: 5000,
                              });
                            } else {
                              handleFilterChange(filterId, []);
                            }
                          }}
                          className="ml-2 text-soft-gray hover:text-gray-700"
                        >
                          <FiX size={14} />
                        </button>
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* Deals grid */}
          {sortedDeals.length === 0 ? (
            <div className="text-center py-12">
              <h3 className="font-semibold text-lg mb-2">
                No Resonant Journeys Found
              </h3>
              <p className={isDyslexic ? 'font-dyslexia' : ''}>
                Adjust your filters to discover matching travel experiences
              </p>
              <button
                onClick={resetFilters}
                className="mt-3 px-4 py-2 bg-calm-blue text-white rounded-lg hover:bg-calm-blue-dark"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div
              className={`grid grid-cols-1 ${
                simplifiedView
                  ? 'sm:grid-cols-2'
                  : 'sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'
              } gap-6`}
            >
              {sortedDeals.map(deal => (
                <DealsCard
                  key={deal.id}
                  deal={deal}
                  onBook={onBook}
                  onSave={onSave}
                  onShare={onShare}
                  simplified={simplifiedView}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Cognitive load warning */}
      {cognitiveLoad > 0.7 && (
        <div className="container mx-auto px-4 mt-6">
          <div className="p-3 bg-soft-yellow rounded-lg text-center">
            <p className={`font-semibold ${isDyslexic ? 'font-dyslexia' : ''}`}>
              Resonance Warning
            </p>
            <p className={isDyslexic ? 'font-dyslexia' : ''}>
              High cognitive load ({Math.round(cognitiveLoad * 100)}%).
              Simplified view activated.
            </p>
            <button
              onClick={() => reduceLoad(0.2)}
              className="mt-2 px-3 py-1 bg-calm-blue text-white rounded-lg"
            >
              Reduce Load
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default DealsSection;
