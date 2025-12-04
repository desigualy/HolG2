// lib/resonance/resonanceUtils.ts

export interface RawItinerary {
  id: string;
  title: string;
  description?: string;
  startDate: string | Date;
  days: Array<{
    id: string;
    title: string;
    date: string | Date;
    activities: Array<{
      id: string;
      title: string;
      time?: string;
      duration?: number;
      location?: string;
      description?: string;
      emotionalRating?: number;
    }>;
  }>;
  emotionalRating?: number;
}

/**
 * Loose, tolerant input shape for itinerary payloads coming from APIs / Supabase.
 * We keep everything structural and optional to avoid hard coupling to backend types.
 */
export interface LooseItineraryInput {
  id?: string;
  itinerary_id?: string;
  title?: string;
  description?: string;
  startDate?: string | Date;
  start_date?: string;
  days?: unknown;
  segments?: unknown;
  emotionalRating?: number;
  [key: string]: unknown;
}

interface LooseDayInput {
  id?: string;
  title?: string;
  date?: string | Date;
  activities?: unknown;
  [key: string]: unknown;
}

interface LooseActivityInput {
  id?: string;
  title?: string;
  time?: string;
  duration?: number;
  location?: string;
  description?: string;
  emotionalRating?: number;
  [key: string]: unknown;
}

function assertItineraryInput(raw: unknown): LooseItineraryInput {
  if (!raw || typeof raw !== 'object') {
    throw new Error('normalizeItineraryData: missing itinerary payload');
  }
  return raw as LooseItineraryInput;
}

/**
 * Normalise loose itinerary data coming from Supabase / API into
 * a shape the UI can trust.
 */
export function normalizeItineraryData(raw: unknown): RawItinerary {
  const src = assertItineraryInput(raw);

  const startDate = new Date(
    (src.startDate as string | Date | undefined) ??
      (src.start_date as string | Date | undefined) ??
      Date.now()
  );

  const rawDays = (src.days as LooseDayInput[] | undefined) ?? [];

  const days = rawDays.map((day, idx) => {
    const rawDay: LooseDayInput = day ?? {};
    const date = new Date(
      (rawDay.date as string | Date | undefined) ?? startDate
    );

    const rawActivities =
      (rawDay.activities as LooseActivityInput[] | undefined) ?? [];

    const activities = rawActivities.map((act, aIdx) => {
      const item: LooseActivityInput = act ?? {};
      const emotionalRating =
        typeof item.emotionalRating === 'number'
          ? item.emotionalRating
          : 0.5;

      return {
        id: item.id ?? `act-${idx}-${aIdx}`,
        title: item.title ?? `Activity ${aIdx + 1}`,
        time: item.time ?? null,
        duration:
          typeof item.duration === 'number' ? item.duration : null,
        location: item.location ?? '',
        description: item.description ?? '',
        emotionalRating,
      };
    });

    return {
      id: rawDay.id ?? `day-${idx}`,
      title: rawDay.title ?? `Day ${idx + 1}`,
      date,
      activities,
    };
  });

  const emotionalRating =
    typeof src.emotionalRating === 'number' ? src.emotionalRating : 0.5;

  return {
    id:
      (src.id as string | undefined) ??
      (src.itinerary_id as string | undefined) ??
      'unknown-itinerary',
    title: (src.title as string | undefined) ?? 'Untitled journey',
    description: (src.description as string | undefined) ?? '',
    startDate,
    days,
    emotionalRating,
  };
}
