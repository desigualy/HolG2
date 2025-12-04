// types/geo.ts
//
// Shared geographic types used by:
// - destination search
// - itinerary rendering
// - deals + prediction services
// - safety / resonance overlays

import type { LocationResonance } from './emotional';

export type GeoResolution = 'country' | 'region' | 'city' | 'airport' | 'poi';

export interface GeoPoint {
  lat: number;
  lng: number;
}

export interface GeoBounds {
  north: number;
  south: number;
  east: number;
  west: number;
}

/**
 * Basic location record (city, region, etc.).
 */
export interface LocationBase {
  id: string;
  name: string;
  slug: string;
  countryCode: string; // ISO-3166 alpha-2
  resolution: GeoResolution;
  coordinates?: GeoPoint;
  bounds?: GeoBounds;
  timezone?: string;
}

/**
 * Country record with optional metadata.
 */
export interface CountryLocation extends LocationBase {
  resolution: 'country';
  name: string;
  iso2: string; // e.g. "GB"
  iso3?: string; // e.g. "GBR"
  region?: string; // e.g. "Europe"
}

/**
 * Airport-level location.
 */
export interface AirportLocation extends LocationBase {
  resolution: 'airport';
  iataCode: string;
  icaoCode?: string;
  cityName?: string;
}

/**
 * City / region record.
 */
export interface CityLocation extends LocationBase {
  resolution: 'city' | 'region';
  population?: number;
  primaryAirportIata?: string;
}

/**
 * Point-of-interest (beach, landmark, etc.).
 */
export interface PoiLocation extends LocationBase {
  resolution: 'poi';
  category?:
    | 'beach'
    | 'mountain'
    | 'city_break'
    | 'theme_park'
    | 'nature'
    | 'nightlife'
    | 'cultural'
    | 'spa'
    | 'other';
}

/**
 * Union of all known location variants.
 */
export type Location =
  | CountryLocation
  | CityLocation
  | AirportLocation
  | PoiLocation
  | LocationBase;

/**
 * Result returned from destination search.
 */
export interface GeoSearchResult {
  location: Location;
  score: number; // 0–1 relevance score
  matchedFields?: string[];
}

/**
 * Travel distance/time approximation between two endpoints.
 */
export interface DistanceMatrixEntry {
  from: GeoPoint;
  to: GeoPoint;
  distanceKm: number;
  durationMinutes?: number;
  mode?: 'flight' | 'train' | 'car' | 'bus' | 'ferry' | 'walk';
}

/**
 * High-level weather summary for itineraries and cards.
 */
export interface WeatherSummary {
  condition: 'sunny' | 'cloudy' | 'rain' | 'snow' | 'windy' | 'mixed' | string;
  temperatureC: number;
  lowC?: number;
  highC?: number;
}

/**
 * Geolocation record decorated with emotional resonance overlays.
 */
export interface ResonantLocation {
  location: Location;
  resonance: LocationResonance;
  weather?: WeatherSummary;
  /**
   * Optional raw tags used by the recommendation engine
   * (e.g. "family-friendly", "party", "quiet").
   */
  tags?: string[];
}

/**
 * Input to a geo search function used by the destination service.
 */
export interface GeoSearchInput {
  query: string;
  limit?: number;
  countryFilter?: string[];
  resolutionFilter?: GeoResolution[];
}
