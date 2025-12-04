'use client';

import React from 'react';
import { neurodiverseTime } from '@/utils/neurodiverseTime';
import { applyDyslexiaStyles } from '@/lib/accessibility/applyDyslexiaStyles';
import { emotionalTruncate } from '@/utils/emotionalTruncate';
import PriceTrendTag from '@/components/deals/PriceTrendTag';

export interface DealCardProps {
  deal: any;          // keep loose here to avoid the TravelDeal type/value clash
  resonance: number;  // kept for future styling if needed
  onSelect: () => void;
}

// any-wrapper so TS stops complaining about prop names
const PriceTrendTagAny: any = PriceTrendTag;

export function DealCard({ deal, resonance, onSelect }: DealCardProps) {
  // apply dyslexia styles as a side-effect if needed (doesn't return style)
  // Relaxed typing locally so we don't have to fight ApplyArg here
  (applyDyslexiaStyles as any)('title');

  return (
    <article className="h-full">
      <div className="h-full flex flex-col rounded-xl overflow-hidden bg-white bg-opacity-5 hover:bg-opacity-10 transition-all">
        {/* Image / visual area */}
        <div className="relative">
          <div
            className="bg-gray-200 border-2 border-dashed w-full h-48"
            aria-label={`Visual for ${deal.title}`}
          />
          <div className="absolute top-0 left-0 right-0 p-3 flex justify-between">
            <span className="text-xs px-2 py-1 bg-blue-900 bg-opacity-70 rounded">
              {deal.type}
            </span>
            {typeof deal.discount !== 'undefined' && (
              <span className="text-xs px-2 py-1 bg-red-600 rounded">
                {deal.discount}% OFF
              </span>
            )}
          </div>
          <div className="absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-black/80 to-transparent">
            <div className="flex justify-between items-end">
              <span className="text-sm font-medium">{deal.destination}</span>
              {deal.departureDate && (
                <span className="text-xs opacity-80">
                  ✈️ {neurodiverseTime(deal.departureDate)}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 p-5 flex flex-col">
          <h3 className="text-xl font-semibold mb-3 line-clamp-2">
            {deal.title}
          </h3>

          <div className="mb-4 flex-1">
            <p className="line-clamp-3 text-sm opacity-90">
              {emotionalTruncate(deal.description ?? '', { maxLength: 120 })}
            </p>
          </div>

          {/* Footer: price + CTA */}
          <div className="mt-auto pt-3 border-t border-white/10">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="flex items-baseline gap-2">
                  {typeof deal.price !== 'undefined' && (
                    <span className="text-xl font-semibold">{deal.price}</span>
                  )}
                  {typeof deal.originalPrice !== 'undefined' && (
                    <span className="text-sm line-through opacity-70">
                      {deal.originalPrice}
                    </span>
                  )}
                </div>
                {deal.priceTrend && (
                  <div className="text-xs mt-1">
                    <PriceTrendTagAny
                      trend={deal.priceTrend.trend}
                      confidence={deal.priceTrend.confidence}
                      small={true}
                    />
                  </div>
                )}
              </div>

              <div className="flex gap-2 items-center">
                {deal.duration && (
                  <span className="text-xs px-2 py-1 bg-green-900 bg-opacity-50 rounded">
                    ⏱️ {deal.duration}
                  </span>
                )}
                <button
                  onClick={onSelect}
                  className="ios-button bg-blue-600 text-white px-3 py-1 rounded-lg text-sm"
                >
                  Details
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
