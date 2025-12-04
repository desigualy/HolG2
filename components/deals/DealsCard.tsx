// components/Deals/DealsCard.tsx
import React, { useState, useCallback, ComponentType } from 'react';
import {
  FiHeart,
  FiShare2,
  FiCalendar,
  FiMapPin,
  FiClock,
  FiInfo,
} from 'react-icons/fi';
import { useEmotionalResonance } from '../../hooks/emotional/useEmotionalResonance';
import { useCognitiveLoad } from '../../hooks/cognitive/useCognitiveLoad';
import { useDyslexiaFont } from '../../hooks/accessibility/useDyslexiaFont';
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

interface DealsCardProps {
  deal: Deal;
  onBook: (dealId: string) => void;
  onSave?: (dealId: string) => void;
  onShare?: (dealId: string) => void;
  className?: string;
  simplified?: boolean;
}

const EMOTIONAL_COLORS = {
  calm: 'bg-calm-blue',
  happy: 'bg-calm-green',
  excited: 'bg-calm-yellow',
  adventurous: 'bg-soft-purple',
  relaxing: 'bg-soft-blue',
  luxury: 'bg-soft-red',
  neutral: 'bg-soft-gray',
};

// Local helpers (lib/utils doesn’t export these)
const formatDateRange = (start: Date, end: Date): string => {
  const opts: Intl.DateTimeFormatOptions = {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  };
  const startStr = start.toLocaleDateString(undefined, opts);
  const endStr = end.toLocaleDateString(undefined, opts);
  return `${startStr} - ${endStr}`;
};

const daysUntil = (date: Date): number => {
  const now = new Date();
  const startOfToday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate()
  ).getTime();
  const target = date.getTime();
  const diffMs = target - startOfToday;
  const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
  return Math.max(0, diffDays);
};

// Loosen external component typings locally so TS doesn't fight our props
const HealMonitorAny = HealMonitor as ComponentType<any>;
const ResonanceIndicatorAny = ResonanceIndicator as ComponentType<any>;
const DogsBodLoaderAny = DogsBodLoader as ComponentType<any>;

export const DealsCard = ({
  deal,
  onBook,
  onSave,
  onShare,
  className = '',
  simplified = false,
}: DealsCardProps) => {
  const { emotionalState } = useEmotionalResonance();
  const { cognitiveLoad, increaseLoad, reduceLoad } = useCognitiveLoad();
  const { isDyslexic } = useDyslexiaFont();

  const [isSaved, setIsSaved] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [showDetails, setShowDetails] = useState(false);

  // Determine if we should show simplified view
  const shouldSimplify = simplified || cognitiveLoad > 0.7;

  // Handle save action
  const handleSave = useCallback(() => {
    if (onSave) {
      onSave(deal.id);
      setIsSaved(prev => !prev);
      reduceLoad(0.05);
    }
  }, [onSave, deal.id, reduceLoad]);

  // Handle share action
  const handleShare = useCallback(() => {
    if (onShare) {
      onShare(deal.id);
      reduceLoad(0.05);
    }
  }, [onShare, deal.id, reduceLoad]);

  // Handle book action
  const handleBook = useCallback(() => {
    onBook(deal.id);
    reduceLoad(0.1);
  }, [onBook, deal.id, reduceLoad]);

  // Toggle details view
  const toggleDetails = useCallback(() => {
    setIsExpanded(prev => !prev);
    setShowDetails(prev => !prev);
    if (!isExpanded) increaseLoad(0.05);
    else reduceLoad(0.05);
  }, [isExpanded, increaseLoad, reduceLoad]);

  // Get emotional background based on tags or state
  const getEmotionalBg = () => {
    if (cognitiveLoad > 0.7) return 'bg-soft-gray';

    // First try deal emotional tags
    if (deal.emotionalTags?.length) {
      for (const tag of deal.emotionalTags) {
        const key = tag.toLowerCase() as keyof typeof EMOTIONAL_COLORS;
        if (EMOTIONAL_COLORS[key]) {
          return EMOTIONAL_COLORS[key];
        }
      }
    }

    // Fallback to user's emotional state
    const key = emotionalState as keyof typeof EMOTIONAL_COLORS;
    return EMOTIONAL_COLORS[key] || EMOTIONAL_COLORS.neutral;
  };

  const emotionalBg = getEmotionalBg();
  const daysLeft = daysUntil(deal.startDate);
  const dateRange = formatDateRange(deal.startDate, deal.endDate);
  const savings = deal.originalPrice - deal.discountedPrice;

  return (
    <div
      className={`
        rounded-xl border border-soft-gray bg-white overflow-hidden shadow-sm
        hover:shadow-md transition-shadow duration-300
        ${shouldSimplify ? 'max-w-xs' : 'max-w-md'}
        ${className}
      `}
      aria-labelledby={`deal-title-${deal.id}`}
    >
      {/* Heal / wellbeing monitor */}
      <HealMonitorAny threshold={0.75} />

      {/* Image section */}
      <div className="relative">
        {!imageLoaded && (
          <div className="bg-soft-gray w-full h-48 flex items-center justify-center">
            <DogsBodLoaderAny active size="sm" />
          </div>
        )}
        <img
          src={deal.imageUrl}
          alt={`${deal.destination} travel destination`}
          className={`w-full h-48 object-cover ${imageLoaded ? 'block' : 'hidden'}`}
          onLoad={() => setImageLoaded(true)}
          onError={() => setImageLoaded(false)}
        />

        {/* Deal badge */}
        <div className="absolute top-3 right-3 bg-soft-red text-white px-3 py-1 rounded-full text-sm font-medium">
          Save {deal.discountPercentage}%
        </div>

        {/* Save button */}
        {!shouldSimplify && onSave && (
          <button
            onClick={handleSave}
            aria-label={isSaved ? 'Remove from saved deals' : 'Save this deal'}
            className={`absolute top-3 left-3 p-2 rounded-full ${
              isSaved
                ? 'bg-soft-red text-white'
                : 'bg-white text-gray-700 hover:bg-soft-white'
            }`}
          >
            <FiHeart fill={isSaved ? 'currentColor' : 'none'} />
          </button>
        )}
      </div>

      {/* Content section */}
      <div className="p-4">
        <div className="flex justify-between items-start">
          <div className="flex-1">
            {/* Wrap GentleTitle so we can attach an id without touching its props */}
            <div id={`deal-title-${deal.id}`}>
              <GentleTitle className="text-lg mb-1">
                {deal.title}
              </GentleTitle>
            </div>

            <div
              className={`flex items-center text-soft-gray ${
                isDyslexic ? 'font-dyslexia' : ''
              }`}
            >
              <FiMapPin className="mr-1" />
              <span>{deal.destination}</span>
            </div>
          </div>

          {!shouldSimplify && onShare && (
            <button
              onClick={handleShare}
              aria-label="Share this deal"
              className="p-1 text-gray-500 hover:text-calm-blue"
            >
              <FiShare2 size={18} />
            </button>
          )}
        </div>

        {/* Date and countdown */}
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <div
            className={`flex items-center ${
              isDyslexic ? 'font-dyslexia' : ''
            }`}
          >
            <FiCalendar className="mr-1 text-soft-gray" />
            <span>{dateRange}</span>
          </div>

          {daysLeft > 0 && !shouldSimplify && (
            <div
              className={`flex items-center ${
                isDyslexic ? 'font-dyslexia' : ''
              }`}
            >
              <FiClock className="mr-1 text-soft-gray" />
              <span>{daysLeft} days until departure</span>
            </div>
          )}
        </div>

        {/* Price section */}
        <div className="mt-4">
          <div className="flex items-end">
            <div className="text-2xl font-bold text-calm-blue">
              {formatCurrency(deal.discountedPrice)}
            </div>

            {!shouldSimplify && (
              <div className="ml-2 text-sm text-soft-gray line-through">
                {formatCurrency(deal.originalPrice)}
              </div>
            )}

            <div className="ml-auto">
              <PriceTrendTag
                priceHistory={deal.priceHistory || []}
                currentPrice={deal.discountedPrice}
                simplified={shouldSimplify}
              />
            </div>
          </div>

          {!shouldSimplify && savings > 0 && (
            <div className="mt-1 text-sm text-soft-green">
              Save {formatCurrency(savings)} per traveler
            </div>
          )}
        </div>

        {/* Resonance indicator */}
        {deal.resonanceLevel !== undefined &&
          cognitiveLoad < 0.8 &&
          !shouldSimplify && (
            <div className="mt-3">
              <ResonanceIndicatorAny
                level={deal.resonanceLevel}
                size="sm"
                label={
                  deal.resonanceLevel > 0.7 ? 'Strong match' : 'Good match'
                }
              />
            </div>
          )}

        {/* Tags */}
        {!shouldSimplify &&
          deal.tags?.length &&
          cognitiveLoad < 0.8 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {deal.tags.map((tag, index) => (
                <span
                  key={index}
                  className="px-2 py-1 bg-soft-gray rounded-full text-xs text-gray-700"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}

        {/* Emotional tags */}
        {!shouldSimplify &&
          deal.emotionalTags?.length &&
          cognitiveLoad < 0.8 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {deal.emotionalTags.map((tag, index) => {
                const key = tag.toLowerCase() as keyof typeof EMOTIONAL_COLORS;
                const bgColor =
                  EMOTIONAL_COLORS[key] || EMOTIONAL_COLORS.neutral;

                return (
                  <span
                    key={index}
                    className={`px-2 py-1 rounded-full text-xs text-white ${bgColor}`}
                  >
                    {tag}
                  </span>
                );
              })}
            </div>
          )}

        {/* Action buttons */}
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            onClick={handleBook}
            className={`
              flex-1 py-2 px-4 rounded-lg font-medium transition-colors
              ${
                shouldSimplify
                  ? 'bg-calm-blue text-white hover:bg-calm-blue-dark'
                  : `${emotionalBg} text-white hover:opacity-90`
              }
            `}
            aria-label={`Book ${deal.title} to ${deal.destination}`}
          >
            Book Now
          </button>

          {!shouldSimplify && (
            <button
              onClick={toggleDetails}
              className="py-2 px-4 rounded-lg border border-soft-gray hover:bg-soft-white flex items-center"
            >
              <FiInfo className="mr-1" />
              Details
            </button>
          )}
        </div>
      </div>

      {/* Expanded details */}
      {showDetails && !shouldSimplify && cognitiveLoad < 0.8 && (
        <div className="p-4 border-t border-soft-gray bg-soft-white">
          <h3 className="font-semibold mb-2">Journey Details</h3>
          <p className={`mb-3 ${isDyslexic ? 'font-dyslexia' : ''}`}>
            {deal.description}
          </p>

          {/* Price history/prediction */}
          {(deal.priceHistory?.length || deal.pricePrediction?.length) && (
            <div className="mt-3">
              <h4 className="font-semibold mb-1">Price Insights</h4>
              <ul
                className={`text-sm ${
                  isDyslexic ? 'font-dyslexia' : ''
                }`}
              >
                {deal.priceHistory?.slice(-3).map((point, i) => (
                  <li key={`hist-${i}`} className="flex justify-between">
                    <span>
                      Price {daysUntil(point.date)} days ago:
                    </span>
                    <span className="font-medium">
                      {formatCurrency(point.price)}
                    </span>
                  </li>
                ))}
                {deal.pricePrediction?.slice(0, 2).map((point, i) => (
                  <li key={`pred-${i}`} className="flex justify-between">
                    <span>
                      Predicted in {daysUntil(point.date)} days:
                    </span>
                    <span className="font-medium text-calm-blue">
                      {formatCurrency(point.predictedPrice)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <button
            onClick={toggleDetails}
            className="mt-3 text-sm text-calm-blue underline"
          >
            Show less details
          </button>
        </div>
      )}

      {/* Cognitive load warning */}
      {cognitiveLoad > 0.7 && (
        <div className="p-2 bg-soft-yellow text-center border-t border-soft-gray">
          <p className={`text-xs ${isDyslexic ? 'font-dyslexia' : ''}`}>
            High cognitive load - showing simplified view
          </p>
        </div>
      )}
    </div>
  );
};

export default DealsCard;
