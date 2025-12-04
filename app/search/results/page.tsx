'use client';

import React, { Suspense, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';

import GentleTitle from '@/components/ui/GentleTitle';
import CalmSection from '@/components/ui/CalmSection';
import ResonanceIndicator from '@/components/ui/ResonanceIndicator';

import { useSession } from '@/context/SessionContext';
import { useSoulprint } from '@/context/SoulprintContext';
import { useEmotionalResonance } from '@/hooks/emotional/useEmotionalResonance';
import { emotionalTruncate } from '@/utils/emotionalTruncate';
import { captureSoulprint } from '@/lib/soulprint/soulprintEvents';

interface SearchResult {
  id: string;
  title: string;
  description: string;
  category: 'flights' | 'hotels' | 'packages' | 'guides' | 'community';
  score: number;
  emotionalTone: string;
  destination?: string;
  tags?: string[];
}

const MOCK_RESULTS: SearchResult[] = [
  {
    id: 'res_1',
    title: 'Calm weekend in Lisbon',
    description:
      'A gentle 3-day itinerary balancing quiet viewpoints, slow mornings, and soft evenings by the river.',
    category: 'packages',
    score: 0.92,
    emotionalTone: 'calm',
    destination: 'Lisbon',
    tags: ['slow-travel', 'city-break', 'sunny', 'gentle'],
  },
  {
    id: 'res_2',
    title: 'Grounding retreat in the Scottish Highlands',
    description:
      'Cabin stays, forest walks, and loch reflections for when your nervous system needs a reset.',
    category: 'packages',
    score: 0.89,
    emotionalTone: 'soothed',
    destination: 'Scottish Highlands',
    tags: ['nature', 'retreat', 'solo-friendly'],
  },
  {
    id: 'res_3',
    title: 'Soft landings in Tokyo',
    description:
      'Introvert-friendly Tokyo trip focused on quiet neighbourhoods, gentle cafes, and sensory-safe spots.',
    category: 'guides',
    score: 0.86,
    emotionalTone: 'curious',
    destination: 'Tokyo',
    tags: ['introvert', 'city-break', 'culture'],
  },
];

function filterResults(
  results: SearchResult[],
  query: string | null,
  tone: string | null,
  categoryFilter: string | null
): SearchResult[] {
  let filtered = [...results];

  if (query) {
    const q = query.toLowerCase();
    filtered = filtered.filter(
      (result) =>
        result.title.toLowerCase().includes(q) ||
        result.description.toLowerCase().includes(q) ||
        result.destination?.toLowerCase().includes(q) ||
        result.tags?.some((tag) => tag.toLowerCase().includes(q))
    );
  }

  if (tone) {
    const t = tone.toLowerCase();
    filtered = filtered.filter((result) =>
      result.emotionalTone.toLowerCase().includes(t)
    );
  }

  if (categoryFilter && categoryFilter !== 'all') {
    filtered = filtered.filter(
      (result) => result.category === categoryFilter
    );
  }

  return filtered.sort((a, b) => b.score - a.score);
}

function SearchResultsContent() {
  const searchParams = useSearchParams();
  const sessionContext = useSession();
  const soulprintContext = useSoulprint();
  const { currentResonance } = useEmotionalResonance(); // number

  const query = searchParams.get('q');
  const toneParam = searchParams.get('tone');
  const categoryParam = searchParams.get('category');

  const [results] = useState<SearchResult[]>(MOCK_RESULTS);
  const [error, setError] = useState<string | null>(null);

  const resonanceValue =
    typeof currentResonance === 'number' ? currentResonance : 0.5;

  const inferredTone = useMemo(() => {
    if (toneParam) return toneParam;
    if (resonanceValue >= 0.75) return 'intense';
    if (resonanceValue <= 0.25) return 'soft';
    return 'steady';
  }, [toneParam, resonanceValue]);

  const filteredResults = useMemo(
    () => filterResults(results, query, toneParam, categoryParam),
    [results, query, toneParam, categoryParam]
  );

  React.useEffect(() => {
    try {
      // New captureSoulprint API: action/emotionalState/source/context
      captureSoulprint({
        action: 'SEARCH_RESULTS_VIEWED',
        emotionalState: inferredTone,
        source: 'search-results',
        context: {
          path:
            typeof window !== 'undefined'
              ? window.location.pathname + window.location.search
              : '/search/results',
          resonance: resonanceValue,
          emotionalLabel: inferredTone,
          meta: {
            query: query ?? null,
            toneParam: toneParam ?? null,
            categoryParam: categoryParam ?? null,
            resultCount: filteredResults.length,
            hasSessionContext: Boolean(sessionContext),
            hasSoulprintContext: Boolean(soulprintContext),
          },
        },
      });
    } catch (err) {
      console.error('[SearchResults] view tracking error', err);
    }
  }, [
    query,
    toneParam,
    categoryParam,
    filteredResults.length,
    inferredTone,
    resonanceValue,
    sessionContext,
    soulprintContext,
  ]);

  const handleResultClick = (result: SearchResult) => {
    try {
      captureSoulprint({
        action: 'SEARCH_RESULT_CLICKED',
        emotionalState: inferredTone,
        source: 'search-results',
        context: {
          path:
            typeof window !== 'undefined'
              ? window.location.pathname + window.location.search
              : '/search/results',
          resonance: resonanceValue,
          emotionalLabel: inferredTone,
          meta: {
            resultId: result.id,
            resultTitle: result.title,
            category: result.category,
            destination: result.destination ?? null,
            tags: result.tags ?? [],
            score: result.score,
            hasSessionContext: Boolean(sessionContext),
            hasSoulprintContext: Boolean(soulprintContext),
          },
        },
      });
    } catch (err: any) {
      console.error('[SearchResults] click tracking error', err);
      setError('We clicked that a bit too hard. The journey is still fine.');
    }
  };

  return (
    <CalmSection
      title={query ? `Results for “${query}”` : 'Your gentle search results'}
    >
      <div className="max-w-5xl mx-auto py-10">
        <div className="flex items-center justify-between gap-4 flex-wrap mb-6">
          <div>
            <GentleTitle level={1}>
              {query ? `Results for “${query}”` : 'Your gentle search results'}
            </GentleTitle>
            <p className="text-resonance-600 mt-2 max-w-xl">
              We&apos;ve filtered options that try to match both your query and
              your emotional space right now.
            </p>
          </div>

          {/* Indicator uses its own context; no props to satisfy TS */}
          <ResonanceIndicator />
        </div>

        <div className="mb-6 flex flex-wrap items-center gap-3 text-sm text-resonance-500">
          {toneParam && (
            <span className="inline-flex items-center rounded-full bg-calm-900/60 border border-calm-600 px-3 py-1">
              Tone: <span className="ml-1 font-medium">{toneParam}</span>
            </span>
          )}
          {categoryParam && categoryParam !== 'all' && (
            <span className="inline-flex items-center rounded-full bg-calm-900/60 border border-calm-600 px-3 py-1">
              Category:{' '}
              <span className="ml-1 font-medium">{categoryParam}</span>
            </span>
          )}
          {sessionContext && (
            <span className="inline-flex items-center rounded-full bg-resonance-900/40 border border-resonance-600 px-3 py-1">
              Session-aware filtering enabled
            </span>
          )}
          {soulprintContext && (
            <span className="inline-flex items-center rounded-full bg-resonance-900/40 border border-resonance-600 px-3 py-1">
              Soulprint awareness active
            </span>
          )}
          {!toneParam && (
            <span className="inline-flex items-center rounded-full bg-calm-900/40 border border-calm-600 px-3 py-1">
              Inferred tone:{' '}
              <span className="ml-1 font-medium">{inferredTone}</span>
            </span>
          )}
        </div>

        <div className="space-y-4">
          {filteredResults.length === 0 && !error ? (
            <div className="text-center py-10 bg-calm-50 rounded-xl">
              <p className="text-resonance-600 mb-4">
                No journeys match your current filters. Try a gentler
                combination, or soften the constraints a bit.
              </p>
              <button
                onClick={() => {
                  if (typeof window !== 'undefined') {
                    window.location.reload();
                  }
                }}
                className="mt-3 px-4 py-2 bg-resonance-500 text-white rounded-lg hover:bg-resonance-600 transition-colors"
              >
                Try Again Gently
              </button>
            </div>
          ) : error ? (
            <div className="bg-compassion-100 p-4 rounded-lg text-center">
              <p className="text-compassion-700">{error}</p>
              <button
                onClick={() => {
                  if (typeof window !== 'undefined') {
                    window.location.reload();
                  }
                }}
                className="mt-3 px-4 py-2 bg-resonance-500 text-white rounded-lg hover:bg-resonance-600 transition-colors"
              >
                Try Again Gently
              </button>
            </div>
          ) : filteredResults.length === 0 ? (
            <div className="text-center py-10 bg-calm-50 rounded-xl">
              <p className="text-resonance-600 mb-4">
                No journeys match your current filters. Try a gentler
                approach.
              </p>
            </div>
          ) : (
            <ul className="space-y-4">
              {filteredResults.map((result) => (
                <li
                  key={result.id}
                  className="rounded-xl border border-border-subtle bg-surface-900/40 px-4 py-3 hover:border-resonance-500/80 transition-colors cursor-pointer"
                  onClick={() => handleResultClick(result)}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h2 className="text-resonance-50 font-semibold">
                        {result.title}
                      </h2>
                      {result.destination && (
                        <p className="text-sm text-resonance-400">
                          {result.destination}
                        </p>
                      )}
                    </div>

                    <span className="inline-flex items-center rounded-full bg-calm-900/60 border border-calm-700 px-3 py-1 text-xs text-resonance-200">
                      {result.category}
                    </span>
                  </div>

                  <p className="mt-2 text-sm text-resonance-200">
                    {emotionalTruncate(result.description, { maxLength: 220 })}
                  </p>

                  <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-resonance-400">
                    <span className="inline-flex items-center rounded-full bg-surface-800/60 px-2 py-1">
                      Tone: {result.emotionalTone}
                    </span>

                    <span className="inline-flex items-center rounded-full bg-surface-800/60 px-2 py-1">
                      Match score: {(result.score * 100).toFixed(0)}%
                    </span>

                    {result.tags?.map((tag) => (
                      <span
                        key={tag}
                        className="inline-flex items-center rounded-full bg-surface-800/60 px-2 py-1"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </CalmSection>
  );
}

export default function SearchResultsPage() {
  return (
    <Suspense
      fallback={
        <CalmSection title="Aligning your search results…">
          <div className="max-w-5xl mx-auto py-10">
            <GentleTitle level={1}>
              Aligning your search results…
            </GentleTitle>
            <p className="text-resonance-600 mt-2 max-w-xl">
              We&apos;re gently matching your query to the right journeys.
            </p>
          </div>
        </CalmSection>
      }
    >
      <SearchResultsContent />
    </Suspense>
  );
}
