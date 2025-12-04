'use client';
// app/Deals/page.tsx

import { useMemo, useState } from 'react';
import type { EmotionalState } from '@/types/emotional';

import CalmSection from '@/components/CalmSection';
import EmotionalCard from '@/components/ui/EmotionalCard';
import ResonanceIndicator from '@/components/ui/ResonanceIndicator';
import HealMonitor from '@/components/He@l/HealMonitor';
import DogsBodLoader from '@/components/DogsBod-i/DogsBodLoader';
import VoiceRecognition from '@/components/voice/VoiceRecognition';
import VoiceStatus from '@/components/voice/VoiceStatus';

type DealTheme =
  | 'family'
  | 'solo'
  | 'romantic'
  | 'wellness'
  | 'adventure'
  | 'cityBreak';

interface Deal {
  id: string;
  title: string;
  subtitle: string;
  location: string;
  priceFrom: number;
  nights: number;
  theme: DealTheme;
  tags: string[];
  emotionalFit: 'gentle' | 'balanced' | 'high-energy';
}

const DEALS: Deal[] = [
  {
    id: 'd1',
    title: 'Quiet Coastal Reset',
    subtitle: 'Low-stimulation seaside stay for burnt-out brains.',
    location: 'Cornwall, UK',
    priceFrom: 329,
    nights: 3,
    theme: 'wellness',
    tags: ['quiet', 'sea', 'short-haul'],
    emotionalFit: 'gentle',
  },
  {
    id: 'd2',
    title: 'Soft City Weekend',
    subtitle: 'Slow-paced city break with curated calm spaces.',
    location: 'Lisbon, Portugal',
    priceFrom: 289,
    nights: 2,
    theme: 'cityBreak',
    tags: ['museums', 'coffee', 'views'],
    emotionalFit: 'balanced',
  },
  {
    id: 'd3',
    title: 'Neurodiverse Family Escape',
    subtitle: 'Sensory-aware resort with quiet zones and clear routines.',
    location: 'Tenerife, Spain',
    priceFrom: 799,
    nights: 7,
    theme: 'family',
    tags: ['family', 'sun', 'pools'],
    emotionalFit: 'gentle',
  },
  {
    id: 'd4',
    title: 'Mountain Flow Retreat',
    subtitle: 'Guided hikes, clean air, and very few notifications.',
    location: 'Dolomites, Italy',
    priceFrom: 612,
    nights: 5,
    theme: 'adventure',
    tags: ['mountains', 'hiking'],
    emotionalFit: 'balanced',
  },
  {
    id: 'd5',
    title: 'Hyper-Social City Sprint',
    subtitle: 'Bars, galleries, and long nights for high-energy days.',
    location: 'Berlin, Germany',
    priceFrom: 259,
    nights: 3,
    theme: 'solo',
    tags: ['nightlife', 'music'],
    emotionalFit: 'high-energy',
  },
];

type SortKey = 'price' | 'nights';

export default function DealsPage() {
  const [query, setQuery] = useState('');
  const [themeFilter, setThemeFilter] = useState<DealTheme | 'all'>('all');
  const [fitFilter, setFitFilter] = useState<Deal['emotionalFit'] | 'all'>(
    'all',
  );
  const [sortKey, setSortKey] = useState<SortKey>('price');

  const filteredDeals = useMemo(() => {
    let list = [...DEALS];

    if (query.trim()) {
      const q = query.toLowerCase();
      list = list.filter(
        (d) =>
          d.title.toLowerCase().includes(q) ||
          d.subtitle.toLowerCase().includes(q) ||
          d.location.toLowerCase().includes(q) ||
          d.tags.some((t) => t.toLowerCase().includes(q)),
      );
    }

    if (themeFilter !== 'all') {
      list = list.filter((d) => d.theme === themeFilter);
    }

    if (fitFilter !== 'all') {
      list = list.filter((d) => d.emotionalFit === fitFilter);
    }

    list.sort((a, b) => {
      if (sortKey === 'price') return a.priceFrom - b.priceFrom;
      return a.nights - b.nights;
    });

    return list;
  }, [query, themeFilter, fitFilter, sortKey]);

  const totalDeals = DEALS.length;
  const matchCount = filteredDeals.length;
  const hasQuery = query.trim().length > 0;

  const emotionalState: EmotionalState = (() => {
    if (matchCount === 0 && hasQuery) return 'alert';
    if (matchCount === 0) return 'fatigue';
    if (matchCount <= totalDeals / 3) return 'content';
    return 'calm';
  })();

  const resonanceLevel: number = (() => {
    if (matchCount === 0 && hasQuery) return 40;
    if (matchCount === 0) return 55;
    if (matchCount <= totalDeals / 3) return 70;
    return 85;
  })();

  const cognitiveLoad: number = hasQuery ? 60 : 40;

  const subtitle =
    matchCount === 0
      ? hasQuery
        ? 'Nothing quite fits that filter yet. Try softening the search or changing the theme.'
        : 'Start with a feeling, a place, or a rough budget. We will keep things gentle by default.'
      : `${matchCount} of ${totalDeals} trips look like they could work with your current bandwidth.`;

  return (
    <CalmSection
      title="Emotional Deals Radar"
      subtitle="Browse trips by how they feel, not just how they look in the brochure."
      tone="CALM"
      cognitiveLoad={cognitiveLoad}
      allowVoice
      className="min-h-screen bg-gradient-to-b from-amber-50 via-slate-50 to-sky-50"
    >
      <div className="container mx-auto px-4 py-6 space-y-6">
        <header className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-slate-900 md:text-3xl">
              Emotional Deals Radar
            </h1>
            <p className="mt-1 max-w-2xl text-sm text-slate-600">
              Curated trips tuned to how you actually feel — not how the adverts
              think you should feel.
            </p>
          </div>

          <div className="flex items-center gap-4">
            <ResonanceIndicator
              size="compact"
              showValue
              cognitiveThreshold={70}
              resonanceFloor={30}
              resonanceLevel={resonanceLevel}
              emotionalState={emotionalState}
              cognitiveLoad={cognitiveLoad}
            />
            <HealMonitor />
            <DogsBodLoader />
          </div>
        </header>

        <EmotionalCard
          state={emotionalState}
          title="Deals tuned to your nervous system"
          subtitle={subtitle}
          className="border border-slate-200 bg-white/70 shadow-sm backdrop-blur-sm"
        />

        <main className="grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,2fr)]">
          <section className="space-y-4">
            <div className="space-y-4 rounded-xl border border-slate-200 bg-white/80 p-4 shadow-sm">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h2 className="text-sm font-semibold text-slate-900">
                    Filter by how the trip should feel
                  </h2>
                  <p className="mt-1 max-w-xs text-xs text-slate-600">
                    Mix search, tags, and emotional fit to narrow down to
                    something your nervous system will actually thank you for.
                  </p>
                </div>

                <VoiceStatus compact className="shrink-0" />
              </div>

              <div className="space-y-3">
                <label className="block space-y-1 text-xs font-medium text-slate-700">
                  Search
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search deals by destination, experience, or price..."
                    className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </label>

                <div className="grid grid-cols-2 gap-2">
                  <label className="space-y-1 text-xs text-slate-700">
                    Theme
                    <select
                      value={themeFilter}
                      onChange={(e) =>
                        setThemeFilter(
                          e.target.value === 'all'
                            ? 'all'
                            : (e.target.value as DealTheme),
                        )
                      }
                      className="w-full rounded-md border border-slate-300 bg-white px-2 py-1.5 text-xs"
                    >
                      <option value="all">Any theme</option>
                      <option value="family">Family</option>
                      <option value="solo">Solo</option>
                      <option value="romantic">Romantic</option>
                      <option value="wellness">Wellness</option>
                      <option value="adventure">Adventure</option>
                      <option value="cityBreak">City break</option>
                    </select>
                  </label>

                  <label className="space-y-1 text-xs text-slate-700">
                    Emotional fit
                    <select
                      value={fitFilter}
                      onChange={(e) =>
                        setFitFilter(
                          e.target.value === 'all'
                            ? 'all'
                            : (e.target.value as Deal['emotionalFit']),
                        )
                      }
                      className="w-full rounded-md border border-slate-300 bg-white px-2 py-1.5 text-xs"
                    >
                      <option value="all">Any</option>
                      <option value="gentle">Gentle</option>
                      <option value="balanced">Balanced</option>
                      <option value="high-energy">High energy</option>
                    </select>
                  </label>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <label className="space-y-1 text-xs text-slate-700">
                    Sort by
                    <select
                      value={sortKey}
                      onChange={(e) =>
                        setSortKey(e.target.value as SortKey)
                      }
                      className="w-full rounded-md border border-slate-300 bg-white px-2 py-1.5 text-xs"
                    >
                      <option value="price">Lowest price</option>
                      <option value="nights">Shortest stay</option>
                    </select>
                  </label>
                </div>
              </div>

              <div className="mt-4 rounded-lg border border-dashed border-slate-200 bg-slate-50/80 p-3">
                <p className="mb-2 text-xs font-medium text-slate-700">
                  Voice control (optional)
                </p>
                <p className="mb-3 text-[0.7rem] text-slate-600">
                  Use the microphone to experiment with voice-led browsing. The
                  system will respect your cognitive load and can be ignored at
                  any time.
                </p>
                <VoiceRecognition />
              </div>
            </div>
          </section>

          <section className="space-y-4">
            {filteredDeals.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white/70 p-8 text-center text-sm text-slate-600">
                <p>No deals match those filters just yet.</p>
                <p className="mt-1 text-xs text-slate-500">
                  Try changing the theme, relaxing the emotional fit, or
                  clearing the search.
                </p>
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {filteredDeals.map((deal) => (
                  <article
                    key={deal.id}
                    className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white/80 p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                  >
                    <div className="space-y-1">
                      <h3 className="text-sm font-semibold text-slate-900">
                        {deal.title}
                      </h3>
                      <p className="text-xs text-slate-600">
                        {deal.subtitle}
                      </p>
                      <p className="text-xs text-slate-500">
                        {deal.location}
                      </p>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-xs">
                      <div className="flex items-baseline gap-1">
                        <span className="text-lg font-semibold text-slate-900">
                          £{deal.priceFrom}
                        </span>
                        <span className="text-[0.7rem] text-slate-500">
                          for {deal.nights} night
                          {deal.nights > 1 ? 's' : ''}
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-1">
                        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[0.65rem] uppercase tracking-wide text-slate-600">
                          {deal.theme}
                        </span>
                        <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[0.65rem] text-amber-700">
                          {deal.emotionalFit === 'gentle'
                            ? 'Gentle'
                            : deal.emotionalFit === 'balanced'
                            ? 'Balanced'
                            : 'High energy'}
                        </span>
                        {deal.tags.map((tag) => (
                          <span
                            key={tag}
                            className="rounded-full bg-slate-50 px-2 py-0.5 text-[0.65rem] text-slate-600"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        </main>
      </div>
    </CalmSection>
  );
}
