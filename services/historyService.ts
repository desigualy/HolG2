// services/historyService.ts

// Local structural types – decoupled from '@/types/history'
export type ResonanceTimelinePoint = {
  day: number;
  score: number;
};

export type TravelHistoryTrip = {
  id: string;
  destination: string;
  dates: { start: string; end: string };
  imageUrl: string;
  resonanceScore: number;
  memoryPreview: string;
  journalEntry: string;
  images: string[];
  itineraryId: string;
  resonanceTimeline: ResonanceTimelinePoint[];
};

export type TravelHistoryYearGroup = {
  year: string;
  trips: TravelHistoryTrip[];
};

export async function fetchTravelHistory(
  userId: string,
  filters: { year: string; resonance: string; sort: string }
): Promise<TravelHistoryYearGroup[]> {
  // TODO: wire real implementation (Supabase, etc.) using userId + filters

  // Mock data structure for illustration
  const data: TravelHistoryYearGroup[] = [
    {
      year: '2024',
      trips: [
        {
          id: 'trip_123',
          destination: 'Kyoto, Japan',
          dates: { start: '2024-03-15', end: '2024-03-25' },
          imageUrl: '/kyoto.jpg',
          resonanceScore: 88,
          memoryPreview:
            "Cherry blossoms in full bloom along the Philosopher's Path",
          journalEntry:
            'The tranquility of the temples provided much-needed peace...',
          images: ['/kyoto1.jpg', '/kyoto2.jpg'],
          itineraryId: 'itinerary_123',
          resonanceTimeline: [
            { day: 1, score: 75 },
            { day: 3, score: 85 },
            { day: 5, score: 92 },
            { day: 7, score: 88 },
          ],
        },
        {
          id: 'trip_456',
          destination: 'Bali, Indonesia',
          dates: { start: '2024-01-10', end: '2024-01-20' },
          imageUrl: '/bali.jpg',
          resonanceScore: 76,
          memoryPreview: 'Sunrise hike up Mount Batur with local guide',
          journalEntry:
            'The physical challenge was rewarded with breathtaking views...',
          images: ['/bali1.jpg', '/bali2.jpg'],
          itineraryId: 'itinerary_456',
          resonanceTimeline: [
            { day: 1, score: 70 },
            { day: 3, score: 80 },
            { day: 5, score: 75 },
            { day: 7, score: 76 },
          ],
        },
      ],
    },
    {
      year: '2023',
      trips: [
        {
          id: 'trip_789',
          destination: 'Paris, France',
          dates: { start: '2023-09-05', end: '2023-09-12' },
          imageUrl: '/paris.jpg',
          resonanceScore: 92,
          memoryPreview: 'Evening picnic under the Eiffel Tower',
          journalEntry: 'The city of lights lived up to its name...',
          images: ['/paris1.jpg', '/paris2.jpg'],
          itineraryId: 'itinerary_789',
          resonanceTimeline: [
            { day: 1, score: 85 },
            { day: 3, score: 90 },
            { day: 5, score: 95 },
            { day: 7, score: 92 },
          ],
        },
      ],
    },
  ];

  // Apply filters
  const filteredByYear = data.filter(
    (yearGroup) => filters.year === 'all' || yearGroup.year === filters.year,
  );

  const filteredByResonance = filteredByYear.map((yearGroup) => ({
    ...yearGroup,
    trips: yearGroup.trips.filter((trip) => {
      if (filters.resonance === 'all') return true;
      if (filters.resonance === 'high') return trip.resonanceScore >= 80;
      if (filters.resonance === 'medium')
        return trip.resonanceScore >= 60 && trip.resonanceScore < 80;
      return trip.resonanceScore < 60;
    }),
  }));

  // Optional: sort by resonance / date using filters.sort later
  return filteredByResonance;
}
