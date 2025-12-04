'use client';

import { createContext } from 'react';

/**
 * Local structural types for Holiday domain.
 * These are deliberately minimal and only encode what the context needs.
 * They do NOT depend on '@/types/holiday' to avoid the value/type confusion.
 */

export interface Destination {
  id: string;
  name: string;
  country: string;
  region?: string;
  imageUrl?: string;
  tags?: string[];
}

export interface Accommodation {
  id: string;
  name: string;
  type: 'hotel' | 'apartment' | 'villa' | 'hostel' | 'other';
  pricePerNight?: number;
  rating?: number;
  location?: string;
}

export interface Activity {
  id: string;
  name: string;
  category: string;
  durationHours?: number;
  price?: number;
}

export interface ItineraryItem {
  id: string;
  day: number;
  activity?: Activity;
  accommodation?: Accommodation;
  notes?: string;
}

export interface Itinerary {
  id: string;
  title: string;
  destinationId: string;
  startDate?: string;
  endDate?: string;
  items: ItineraryItem[];
}

export type HolidayEventType =
  | 'DESTINATION_SELECTED'
  | 'ITINERARY_UPDATED'
  | 'PACKAGE_APPLIED'
  | 'ACTIVITY_ADDED'
  | 'ACCOMMODATION_ADDED';

export interface HolidayEvent {
  type: HolidayEventType;
  timestamp: number;
  payload?: unknown;
}

export interface HolidayPackage {
  id: string;
  name: string;
  description?: string;
  basePrice: number;
  includedActivities?: Activity[];
  includedAccommodation?: Accommodation;
  tags?: string[];
}

export interface OracleForecast {
  itineraryId: string;
  weatherScore: number;      // 0–1
  culturalScore: number;     // 0–1
  safetyScore: number;       // 0–1
  energyResonance: number;   // 0–1
  timestamp: number;
}

/**
 * Context shape
 */
export interface HolidayContextValue {
  currentDestination: Destination | null;
  currentItinerary: Itinerary | null;
  availablePackages: HolidayPackage[];
  dispatchEvent: (event: HolidayEvent) => void;
  addToItinerary: (item: Activity | Accommodation) => void;
  calculateResonance: (itinerary: Itinerary) => number;
  getOracleForecast: (itineraryId: string) => OracleForecast;
}

/**
 * Default forecast – safe structural placeholder
 */
const DEFAULT_FORECAST: OracleForecast = {
  itineraryId: 'unknown',
  weatherScore: 0,
  culturalScore: 0,
  safetyScore: 0,
  energyResonance: 0,
  timestamp: Date.now(),
};

/**
 * Context instance
 */
export const HolidayContext = createContext<HolidayContextValue>({
  currentDestination: null,
  currentItinerary: null,
  availablePackages: [],
  dispatchEvent: () => {},
  addToItinerary: () => {},
  calculateResonance: () => 0,
  getOracleForecast: () => DEFAULT_FORECAST,
});
