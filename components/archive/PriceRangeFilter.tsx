// components/archive/PriceRangeFilter.tsx
'use client';

import { useState, useEffect } from 'react';
import { Slider } from '@/components/ui/Slider';

interface PriceRangeFilterProps {
  minPrice: number;
  maxPrice: number;
  currency?: string;
}

export default function PriceRangeFilter({
  minPrice,
  maxPrice,
  currency = 'USD',
}: PriceRangeFilterProps) {
  const [range, setRange] = useState<[number, number]>([minPrice, maxPrice]);

  // Format currency based on user's locale
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
      minimumFractionDigits: 0,
    }).format(value);
  };

  useEffect(() => {
    setRange([minPrice, maxPrice]);
  }, [minPrice, maxPrice]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="text-sm font-medium text-gray-900">
          {formatCurrency(range[0])}
        </div>
        <div className="text-sm font-medium text-gray-900">
          {formatCurrency(range[1])}
        </div>
      </div>

      <Slider
        min={minPrice}
        max={maxPrice}
        step={50}
        value={range}
        // Slider from shadcn uses number[] – keep it typed
        onValueChange={(value: number[]) =>
          setRange(value as [number, number])
        }
      />

      <div className="mt-4 flex items-center">
        <input
          type="checkbox"
          id="price-alerts"
          className="h-4 w-4 rounded border-gray-300 text-emerald-600 focus:ring-emerald-500"
        />
        <label htmlFor="price-alerts" className="ml-3 text-sm text-gray-700">
          Notify me if prices drop
        </label>
      </div>
    </div>
  );
}
