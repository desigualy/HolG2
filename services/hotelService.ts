// services/hotelService.ts

import { routeThroughCanonical } from '@/lib/agents/canonicalRouter';

// Local structural type – decoupled from '@/types/holiday'
export type HotelSearchParams = {
  location: string;
  checkIn: string;      // ISO date string
  checkOut: string;     // ISO date string
  guests: number;
  rooms: number;
  resonanceLevel: number; // 0–1
};

/**
 * Validate and normalise raw search params into a clean HotelSearchParams object.
 */
export function validateSearchParams(raw: any): HotelSearchParams {
  const { location, checkIn, checkOut, guests, rooms, resonanceLevel } = raw ?? {};

  // Basic validation
  if (!location || typeof location !== 'string' || location.trim().length < 2) {
    throw new Error('INVALID_LOCATION');
  }

  // Normalise dates
  const normalizedCheckIn = new Date(checkIn);
  const normalizedCheckOut = new Date(checkOut);

  if (Number.isNaN(normalizedCheckIn.getTime()) || Number.isNaN(normalizedCheckOut.getTime())) {
    throw new Error('INVALID_DATE');
  }

  // Ensure checkOut is after checkIn
  if (normalizedCheckOut <= normalizedCheckIn) {
    throw new Error('INVALID_DATE_RANGE');
  }

  // Validate numbers with sane caps
  const guestsNum = Math.min(Math.max(parseInt(guests as string, 10) || 1, 1), 10);
  const roomsNum = Math.min(Math.max(parseInt(rooms as string, 10) || 1, 1), 4);

  const resonanceNum = (() => {
    const n =
      typeof resonanceLevel === 'number'
        ? resonanceLevel
        : parseFloat(resonanceLevel as string);
    if (Number.isNaN(n)) return 0.5;
    return Math.min(Math.max(n, 0), 1);
  })();

  return {
    location: location.trim(),
    checkIn: normalizedCheckIn.toISOString(),
    checkOut: normalizedCheckOut.toISOString(),
    guests: guestsNum,
    rooms: roomsNum,
    resonanceLevel: resonanceNum,
  };
}

/**
 * Canonicalised hotel search – routes through the agent router.
 * The exact shape of the results is intentionally left as `any` to
 * avoid tight coupling; downstream callers can refine as needed.
 */
export async function searchHotels(
  params: HotelSearchParams,
): Promise<any> {
  // `routeThroughCanonical` expects a thunk: () => Promise<unknown>
  return routeThroughCanonical('HOTEL_SEARCH', async () => {
    // Here is where you'd plug in the real search call (e.g. upstream API)
    // For now we feed the validated params through the canonical router.
    return params;
  });
}
