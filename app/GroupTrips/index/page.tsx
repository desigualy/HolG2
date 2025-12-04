'use client';

// app/GroupTrips/index/page.tsx
//
// Overview page for curated group trips.
// Uses a real data structure (GROUP_TRIPS) that can later be wired to
// Supabase or another backend without changing the shape of the UI.

import CalmSection from '@/components/ui/CalmSection';
import GentleTitle from '@/components/ui/GentleTitle';
import EmotionalCard from '@/components/ui/EmotionalCard';
import DogsBodLoader from '@/components/DogsBod-i/DogsBodLoader';
import ResonanceIndicator from '@/components/ui/ResonanceIndicator';
import { Button } from '@/components/ui/button';
import { useEmotionalResonance } from '@/hooks/emotional/useEmotionalResonance';
import { useRouter } from 'next/navigation';

type GroupTrip = {
  id: string;
  title: string;
  summary: string;
  destination: string;
  style: 'quiet' | 'adventurous' | 'retreat' | 'family';
  maxGroupSize: number;
  typicalPriceFrom: number;
  currency: string;
  focusTags: string[];
};

const GROUP_TRIPS: GroupTrip[] = [
  {
    id: 'quiet-crete-retreat',
    title: 'Quiet Crete Coastal Retreat',
    summary:
      'Small-group coastal retreat in Crete with plenty of downtime, shaded spots, and optional social activities.',
    destination: 'Crete, Greece',
    style: 'quiet',
    maxGroupSize: 10,
    typicalPriceFrom: 780,
    currency: 'GBP',
    focusTags: ['low-stimulation', 'sea views', 'gentle-walks'],
  },
  {
    id: 'neurodiverse-city-soft-london',
    title: 'Soft-Landing London City Break',
    summary:
      'Guided city break for neurodiverse travelers with structured days, quiet corners, and clear meeting points.',
    destination: 'London, UK',
    style: 'adventurous',
    maxGroupSize: 8,
    typicalPriceFrom: 620,
    currency: 'GBP',
    focusTags: ['neurodiversity', 'structure', 'public-transport-support'],
  },
  {
    id: 'family-portugal-villa',
    title: 'Family Villa Week in Portugal',
    summary:
      'Hosted villa stay with other families, private rooms, shared pool, and optional day trips at your pace.',
    destination: 'Algarve, Portugal',
    style: 'family',
    maxGroupSize: 16,
    typicalPriceFrom: 950,
    currency: 'GBP',
    focusTags: ['family', 'shared-space', 'flexible-schedule'],
  },
  {
    id: 'mindful-mountains-austria',
    title: 'Mindful Mountain Retreat',
    summary:
      'Calm mountain days with short walks, quiet evenings, and a focus on rest rather than achievement.',
    destination: 'Salzburg region, Austria',
    style: 'retreat',
    maxGroupSize: 12,
    typicalPriceFrom: 1100,
    currency: 'GBP',
    focusTags: ['mindfulness', 'mountains', 'slow-travel'],
  },
];

export default function GroupTripsIndexPage() {
  const { resonanceLevel } = useEmotionalResonance() as any;
  const router = useRouter();

  const handleExploreForum = () => {
    router.push('/Forum/group-trips');
  };

  const handleViewTrip = (tripId: string) => {
    // This route can later be wired to a real trip details page.
    // For now, we push to Forum group-trips with context.
    router.push('/Forum/group-trips');
  };

  return (
    <div className="space-y-4">
      <DogsBodLoader view="GroupTrips" />

      <header className="flex items-start justify-between gap-3">
        <div>
          <GentleTitle title="Curated Group Trips" />
          <p className="text-xs text-zinc-400">
            Small groups, clear structure, and itineraries built for people who
            care about energy, safety, and emotional load.
          </p>
        </div>
        <ResonanceIndicator level={resonanceLevel ?? 0} />
      </header>

      <CalmSection title="Why group trips here are different">
        <EmotionalCard
          tone="gentle"
          title="Not just cheaper, but kinder"
          message="These trips are designed around human nervous systems, not just margins. Fewer people, clearer plans, and breathing room built in."
        />
        <p className="mt-2 text-[11px] text-zinc-500">
          In time, these entries can be populated from your live inventory or
          partner feeds. For now, they act as examples of the kind of trips
          HolidayGo2 chooses to highlight.
        </p>
      </CalmSection>

      <section className="space-y-2 rounded-xl border border-zinc-800 bg-zinc-950/80 p-3 text-xs">
        {GROUP_TRIPS.map((trip) => (
          <article
            key={trip.id}
            className="flex flex-col gap-2 rounded-lg bg-zinc-900/80 p-2 md:flex-row md:items-center md:justify-between"
          >
            <div>
              <h2 className="text-sm font-semibold text-zinc-50">
                {trip.title}
              </h2>
              <p className="text-[11px] text-zinc-400">{trip.destination}</p>
              <p className="mt-1 text-[11px] text-zinc-300">{trip.summary}</p>
              <p className="mt-1 text-[11px] text-zinc-500">
                Style:{' '}
                {trip.style === 'quiet'
                  ? 'Quiet / low stimulation'
                  : trip.style === 'retreat'
                    ? 'Retreat / restorative'
                    : trip.style === 'family'
                      ? 'Family-friendly'
                      : 'Gentle adventure'}
              </p>
              <p className="mt-1 text-[11px] text-zinc-500">
                Focus:{' '}
                {trip.focusTags.map((tag) => `#${tag}`).join(' ')}
              </p>
            </div>
            <div className="mt-1 flex flex-col items-end gap-1 md:mt-0">
              <p className="text-sm font-semibold text-emerald-400">
                from {trip.currency}{' '}
                {trip.typicalPriceFrom.toFixed(0).toString()}
              </p>
              <p className="text-[10px] text-zinc-500">
                Max group size {trip.maxGroupSize}
              </p>
              <div className="flex gap-2">
                <Button
                  size="xs"
                  variant="outline"
                  onClick={handleExploreForum}
                >
                  Talk to others
                </Button>
                <Button size="xs" onClick={() => handleViewTrip(trip.id)}>
                  View details
                </Button>
              </div>
            </div>
          </article>
        ))}
      </section>
    </div>
  );
}
