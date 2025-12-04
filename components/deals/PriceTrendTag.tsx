// components/Deals/PriceTrendTag.tsx
import React, { useMemo } from 'react';
import { FiArrowUp, FiArrowDown, FiMinus } from 'react-icons/fi';
import { useDyslexiaFont } from '../../hooks/accessibility/useDyslexiaFont';
import { useCognitiveLoad } from '../../hooks/cognitive/useCognitiveLoad';

interface PriceTrendTagProps {
  priceHistory: { date: Date; price: number }[];
  currentPrice: number;
  simplified?: boolean;
  className?: string;
}

export const PriceTrendTag = ({
  priceHistory,
  currentPrice,
  simplified = false,
  className = '',
}: PriceTrendTagProps) => {
  const { isDyslexic } = useDyslexiaFont();
  const { cognitiveLoad } = useCognitiveLoad();

  // Calculate price trend
  const { direction, percentage, days, hasData } = useMemo(() => {
    if (!priceHistory || priceHistory.length === 0) {
      return { direction: 'stable', percentage: 0, days: 0, hasData: false };
    }

    // Sort history by date ascending
    const sortedHistory = [...priceHistory].sort(
      (a, b) => a.date.getTime() - b.date.getTime()
    );

    const latestPoint = sortedHistory[sortedHistory.length - 1];
    const referencePoint =
      sortedHistory.length >= 3
        ? sortedHistory[Math.floor(sortedHistory.length * 0.7)] // Use 70th percentile for robustness
        : sortedHistory[0];

    const daysDifference = Math.max(
      1,
      Math.floor(
        (latestPoint.date.getTime() - referencePoint.date.getTime()) /
          (1000 * 60 * 60 * 24)
      )
    );

    const priceDifference = currentPrice - referencePoint.price;
    const percentageChange = Math.abs(
      (priceDifference / referencePoint.price) * 100
    );

    return {
      direction:
        priceDifference > 0
          ? 'increasing'
          : priceDifference < 0
          ? 'decreasing'
          : 'stable',
      percentage: Math.round(percentageChange),
      days: daysDifference,
      hasData: true,
    };
  }, [priceHistory, currentPrice]);

  // Determine styles based on trend direction
  const { icon, color, label } = useMemo(() => {
    switch (direction) {
      case 'increasing':
        return {
          icon: FiArrowUp,
          color: 'text-soft-red',
          bgColor: 'bg-soft-red/10',
          label: 'Increasing',
        };
      case 'decreasing':
        return {
          icon: FiArrowDown,
          color: 'text-calm-green',
          bgColor: 'bg-calm-green/10',
          label: 'Decreasing',
        };
      default:
        return {
          icon: FiMinus,
          color: 'text-soft-gray',
          bgColor: 'bg-soft-gray/10',
          label: 'Stable',
        };
    }
  }, [direction]);

  // Handle cognitive load and simplified mode
  const shouldSimplify = simplified || cognitiveLoad > 0.7;
  const Icon = icon;

  // No data to show
  if (!hasData) {
    return null;
  }

  // Minimal view for high cognitive load
  if (cognitiveLoad > 0.8) {
    return (
      <span
        className={`inline-block p-1 rounded-full ${color} ${className}`}
        aria-label={`Price trend: ${label}`}
      >
        <Icon size={12} />
      </span>
    );
  }

  // Simplified view
  if (shouldSimplify) {
    return (
      <span
        className={`inline-flex items-center px-2 py-1 rounded-full text-xs ${color} ${className}`}
        aria-label={`Price ${label} by ${percentage}% over ${days} days`}
      >
        <Icon className="mr-1" size={12} />
        <span className={isDyslexic ? 'font-dyslexia' : ''}>
          {`${percentage}%`}
        </span>
      </span>
    );
  }

  // Full view
  return (
    <div
      className={`inline-flex items-center px-3 py-1 rounded-full text-sm ${color} ${className}`}
      aria-label={`Price has been ${label} by ${percentage}% over the last ${days} days`}
    >
      <Icon className="mr-2" size={14} />
      <div>
        <span
          className={`font-medium ${isDyslexic ? 'font-dyslexia' : ''}`}
        >
          {label} {`${percentage}%`}
        </span>
        <span
          className={`text-xs block ${isDyslexic ? 'font-dyslexia' : ''}`}
        >
          last {days} {days === 1 ? 'day' : 'days'}
        </span>
      </div>
    </div>
  );
};

// Default export with memoization
export default React.memo(PriceTrendTag);
