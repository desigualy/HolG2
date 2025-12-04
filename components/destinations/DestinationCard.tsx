'use client';

import React from 'react';
import type { TravelDestination } from '@/types/holiday';
import { emotionalTruncate } from '@/lib/utils';
import { neurodiverseTime } from '@/utils/neurodiverseTime';

type DestinationWithMeta = TravelDestination & {
  region?: string;
  climate?: string;
  bestTime?: unknown;
  experienceType?: string;
  mood?: string;
  resonanceScore?: number;
};

interface DestinationCardProps {
  destination: DestinationWithMeta;
  resonance: number;
  onSelect: () => void;
}

export function DestinationCard({
  destination,
  resonance,
  onSelect
}: DestinationCardProps) {
  const regionLabel = destination.region ?? 'Various regions';
  const climateLabel = destination.climate ?? 'Mixed climate';

  const bestTimeLabel = destination.bestTime
    ? neurodiverseTime(destination.bestTime as any)
    : 'Flexible timing';

  const experienceLabel = destination.experienceType ?? 'Mixed experiences';
  const moodLabel = destination.mood ?? 'Flexible mood';
  const resonanceScore = destination.resonanceScore ?? resonance;
  const description =
    destination.description
      ? emotionalTruncate(destination.description, 150)
      : '';

  return (
    <article className="h-full">
      <div
        className="h-full flex flex-col rounded-xl overflow-hidden bg-white bg-opacity-5 hover:bg-opacity-10 transition-all cursor-pointer"
        onClick={onSelect}
      >
        <div className="relative h-48">
          <div
            className="bg-gray-200 border-2 border-dashed w-full h-full"
            aria-label={`Visual for ${destination.name}`}
          />
          <div className="absolute top-0 left-0 right-0 p-3 flex justify-between">
            <span className="text-xs px-2 py-1 bg-blue-900 bg-opacity-70 rounded">
              {regionLabel}
            </span>
            <span className="text-xs px-2 py-1 bg-white bg-opacity-20 rounded">
              {climateLabel}
            </span>
          </div>
          <div className="absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-black/80 to-transparent">
            <h3 className="text-xl font-semibold">
              {destination.name}
            </h3>
          </div>
        </div>

        <div className="flex-1 p-5 flex flex-col">
          <div className="flex items-center gap-2 text-sm mb-3">
            <span className="opacity-80">
              {bestTimeLabel}
            </span>
            <span className="px-2 py-1 bg-white bg-opacity-10 rounded text-xs">
              {experienceLabel}
            </span>
          </div>

          <p className="mb-4 flex-1 line-clamp-3 text-sm">
            {description}
          </p>

          <div className="mt-auto pt-3 border-t border-white/10">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="text-xs px-2 py-1 bg-white bg-opacity-10 rounded">
                  {moodLabel}
                </span>
                <span className="text-xs opacity-70">
                  {resonanceScore}/10 resonance
                </span>
              </div>

              <button
                className="ios-button bg-blue-600 text-white px-3 py-1 rounded-lg text-sm"
                aria-label={`Experience ${destination.name}`}
              >
                Feel This Place
              </button>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}

interface EmptyStateProps {
  query: string;
  region: string;
  climate: string;
  experience: string;
  mood: string;
}

export function EmptyState({
  query,
  region,
  climate,
  experience,
  mood
}: EmptyStateProps) {
  return (
    <div className="py-16 text-center rounded-xl bg-white bg-opacity-5">
      <p className="text-sm opacity-80">
        No destinations match your current journey vision.
      </p>

      <div className="mt-6 max-w-md mx-auto">
        <h3 className="text-lg font-medium mb-3">Suggestions:</h3>
        <ul className="space-y-2 text-left text-sm">
          {query && <li>• Try different keywords for &quot;{query}&quot;</li>}
          {region && <li>• Expand your region beyond &quot;{region}&quot;</li>}
          {climate && <li>• Consider other climates beyond &quot;{climate}&quot;</li>}
          {experience && (
            <li>• Broaden experience types beyond &quot;{experience}&quot;</li>
          )}
          {mood && <li>• Adjust your mood filter from &quot;{mood}&quot;</li>}
          <li>• Use the main agents for more personalised suggestions</li>
        </ul>

        <div className="mt-6">
          <a
            href="/destinations"
            className="ios-button bg-blue-600 text-white px-4 py-2 rounded-lg"
          >
            Reset Filters
          </a>
        </div>
      </div>
    </div>
  );
}

export function DestinationsLoadingSkeleton() {
  return (
    <div className="neurodiverse-layout p-4 max-w-6xl mx-auto">
      <div className="mb-8">
        <div className="h-12 bg-white bg-opacity-10 rounded w-1/2 mb-6 animate-pulse" />
        <div className="h-48 bg-white bg-opacity-5 rounded-xl mb-6 animate-pulse" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <div className="lg:col-span-1">
          <div className="space-y-4 p-5 bg-white bg-opacity-5 rounded-xl">
            {[...Array(5)].map((_, i) => (
              <div
                key={i}
                className="h-10 bg-white bg-opacity-10 rounded animate-pulse"
              />
            ))}
          </div>
        </div>

        <div className="lg:col-span-3">
          <div className="flex justify-between mb-8">
            <div className="h-6 bg-white bg-opacity-10 rounded w-1/4 animate-pulse" />
            <div className="h-5 bg-white bg-opacity-10 rounded w-1/6 animate-pulse" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div
                key={i}
                className="rounded-xl overflow-hidden bg-white bg-opacity-5"
              >
                <div className="h-48 bg-white bg-opacity-10 animate-pulse" />
                <div className="p-5 space-y-3">
                  <div className="h-6 bg-white bg-opacity-10 rounded w-3/4 animate-pulse" />
                  <div className="h-4 bg-white bg-opacity-10 rounded w-1/3 animate-pulse" />
                  <div className="h-4 bg-white bg-opacity-10 rounded w-full animate-pulse" />
                  <div className="h-4 bg-white bg-opacity-10 rounded w-5/6 animate-pulse" />
                  <div className="h-4 bg-white bg-opacity-10 rounded w-3/4 animate-pulse" />
                  <div className="h-10 bg-white bg-opacity-10 rounded mt-4 animate-pulse" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function DestinationsErrorFallback({ error }: { error: unknown }) {
  return (
    <div className="neurodiverse-layout p-4 max-w-2xl mx-auto">
      <div className="p-6 rounded-xl bg-red-900 bg-opacity-20 text-center">
        <p className="text-sm font-medium mb-2">
          Our destination guides seem to be exploring elsewhere.
        </p>

        <div className="mt-4">
          <p className="mb-4">
            We&apos;re having trouble loading destinations at the moment.
          </p>

          <div className="text-sm opacity-70 mb-6">
            {(error as Error).message || 'Unknown error occurred'}
          </div>

          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button
              onClick={() => window.location.reload()}
              className="ios-button bg-blue-600 text-white px-4 py-2 rounded-lg"
            >
              Try Again
            </button>
            <a
              href="/"
              className="ios-button bg-white bg-opacity-10 px-4 py-2 rounded-lg"
            >
              Return Home
            </a>
          </div>
        </div>
      </div>

      <div className="mt-10">
        <p className="text-sm opacity-80 mb-3">
          While we resolve this, here are places that stir the soul:
        </p>
        <div className="mt-6 p-6 bg-white bg-opacity-5 rounded-xl text-sm">
          <ul className="space-y-3">
            <li>• Santorini, Greece – Sunset views over white-washed buildings</li>
            <li>• Kyoto, Japan – Cherry blossoms framing ancient temples</li>
            <li>• Banff, Canada – Emerald lakes beneath snow-capped peaks</li>
            <li>• Cappadocia, Turkey – Hot air balloons at sunrise</li>
            <li>• Ubud, Bali – Jungle tranquility and spiritual retreats</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
