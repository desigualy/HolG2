// app/PriceTrends/page.tsx
'use client';

import React, { useState, useMemo } from 'react';
import CalmSection from '@/components/ui/CalmSection';
import EmotionalCard from '@/components/ui/EmotionalCard';
import GentleTitle from '@/components/ui/GentleTitle';
import ResonanceIndicator from '@/components/ui/ResonanceIndicator';
import { getNeurodiverseTimings } from '@/utils/neurodiverseTime';
import { emotionalTruncate } from '@/utils/emotionalTruncate';
import { useEmotionalResonance } from '@/hooks/emotional/useEmotionalResonance';
import { useCognitiveLoad } from '@/hooks/cognitive/useCognitiveLoad';

type TrendDirection = 'rising' | 'falling' | 'stable';

interface PriceTrendPoint {
  id: string;
  destination: string;
  category: string;
  date: string;
  price: number;
  direction: TrendDirection;
}

const MOCK_TRENDS: PriceTrendPoint[] = [
  {
    id: '1',
    destination: 'Santorini',
    category: 'flights',
    date: '2024-03-01',
    price: 210,
    direction: 'rising',
  },
  {
    id: '2',
    destination: 'Santorini',
    category: 'hotel',
    date: '2024-03-01',
    price: 120,
    direction: 'stable',
  },
  {
    id: '3',
    destination: 'Tokyo',
    category: 'flights',
    date: '2024-03-01',
    price: 680,
    direction: 'falling',
  },
];

const EmotionalCardAny = EmotionalCard as any;
const ResonanceIndicatorAny = ResonanceIndicator as any;

export default function PriceTrendsPage() {
  const emotional = useEmotionalResonance() as any;
  const resonanceLevel: number = emotional?.resonanceLevel ?? 60;

  const cognitive = useCognitiveLoad() as any;
  const cognitiveLoad: number =
    cognitive?.cognitiveLoad ?? cognitive?.level ?? 50;

  const [selectedDestination, setSelectedDestination] = useState<string | 'all'>(
    'all'
  );
  const [selectedCategory, setSelectedCategory] = useState<string | 'all'>(
    'all'
  );

  const trendData = useMemo(() => MOCK_TRENDS, []);

  const filteredData = useMemo(() => {
    if (!trendData) return [];

    return trendData.filter((point) => {
      if (
        selectedDestination !== 'all' &&
        point.destination !== selectedDestination
      )
        return false;
      if (selectedCategory !== 'all' && point.category !== selectedCategory)
        return false;
      return true;
    });
  }, [trendData, selectedDestination, selectedCategory]);

  const destinations = Array.from(
    new Set(trendData?.map((t) => t.destination) || [])
  );
  const categories = Array.from(
    new Set(trendData?.map((t) => t.category) || [])
  );

  const intro = emotionalTruncate(
    'A calm view of how prices are moving, without pressure to “act now”. We show gentle trends, not flashing warnings.',
    { maxLength: 220 }
  );

  // Keep original neurodiverse timing behaviour, but bypass TS signature mismatch safely
  const cognitiveValue =
    cognitiveLoad > 66 ? 90 : cognitiveLoad < 33 ? 10 : 50;

  const { notificationMs } = (getNeurodiverseTimings as any)(
    'CURIOUS',
    cognitiveValue,
    {
      baseTransitionMs: 600,
      baseNotificationMs: 2400,
    }
  );

  const refreshedSeconds = Math.max(1, Math.round(notificationMs / 1000));

  return (
    <CalmSection title="Price Trends">
      <ResonanceIndicatorAny level={resonanceLevel} />

      <div className="p-4 max-w-6xl mx-auto">
        <header className="mb-6">
          <GentleTitle>Price Trends</GentleTitle>
          <p className="calm-intro">{intro}</p>

          <p className="text-xs opacity-70 mt-2">
            Data refreshed window: ~{refreshedSeconds}s · Cognitive load:{' '}
            {cognitiveLoad}%
          </p>
        </header>

        <EmotionalCardAny>
          <div className="flex flex-wrap gap-4 items-end">
            <div>
              <label className="block text-sm mb-1">Destination</label>
              <select
                value={selectedDestination}
                onChange={(e) => setSelectedDestination(e.target.value as any)}
                className="neurodiverse-input px-3 py-2 rounded-lg bg-black/40 border border-white/20"
              >
                <option value="all">All destinations</option>
                {destinations.map((dest) => (
                  <option key={dest} value={dest}>
                    {dest}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm mb-1">Category</label>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value as any)}
                className="neurodiverse-input px-3 py-2 rounded-lg bg-black/40 border border-white/20"
              >
                <option value="all">All categories</option>
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </EmotionalCardAny>

        <section className="mt-6">
          {filteredData.length === 0 ? (
            <p className="opacity-80 text-sm">
              No trend points match that combination yet. Try widening your
              filters.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
              {filteredData.map((point) => (
                <div
                  key={point.id}
                  className="rounded-xl bg-black/40 border border-white/15 p-4 flex flex-col gap-2"
                >
                  <div className="flex justify-between items-center">
                    <span className="font-semibold text-sm">
                      {point.destination} · {point.category}
                    </span>
                    <span className="text-xs opacity-70">{point.date}</span>
                  </div>

                  <div className="flex justify-between items-baseline">
                    <span className="text-2xl font-bold">£{point.price}</span>
                    <span
                      className={
                        point.direction === 'rising'
                          ? 'text-amber-300 text-xs'
                          : point.direction === 'falling'
                          ? 'text-emerald-300 text-xs'
                          : 'text-slate-200 text-xs'
                      }
                    >
                      {point.direction === 'rising'
                        ? 'Gently rising'
                        : point.direction === 'falling'
                        ? 'Softly easing'
                        : 'Holding steady'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </CalmSection>
  );
}
