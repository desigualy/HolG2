// lib/geo.ts
import { ResonanceCache } from './resonance/resonanceCache';
import { LocationResonance } from '../types/emotional';
import * as cache from '../utils/cache';
import { getSoulprint } from '../utils/soulprintId';
import emotionalTruncate from '../utils/emotionalTruncate';

// Runtime cache shim – we don't care about TS typings here
const cacheApi = cache as any;

// =====================
// TYPES & INTERFACES
// =====================
export type Coordinates = {
  latitude: number;
  longitude: number;
  accuracy?: number;
  timestamp?: number;
};

export type GeoLocation = Coordinates & {
  name?: string;
  resonance?: LocationResonance;
  emotionalWeight?: number;
};

export type ProximityThreshold = 'intimate' | 'personal' | 'social' | 'public';

export interface GeoBoundary {
  north: number;
  south: number;
  east: number;
  west: number;
}

export enum GeoError {
  PERMISSION_DENIED = 'PERMISSION_DENIED',
  POSITION_UNAVAILABLE = 'POSITION_UNAVAILABLE',
  TIMEOUT = 'TIMEOUT',
  RESONANCE_UNAVAILABLE = 'RESONANCE_UNAVAILABLE',
  INVALID_COORDINATES = 'INVALID_COORDINATES',
  CACHE_FAILURE = 'CACHE_FAILURE',
}

// =====================
// CONSTANTS
// =====================
const PROXIMITY_THRESHOLDS: Record<ProximityThreshold, number> = {
  intimate: 0.5, // 500m
  personal: 5, // 5km
  social: 20, // 20km
  public: 100, // 100km
};

const EARTH_RADIUS_KM = 6371;
const MAX_CACHE_AGE = 15 * 60 * 1000; // 15 minutes
const RESONANCE_FETCH_TIMEOUT = 5000; // 5 seconds

// =====================
// CORE GEO FUNCTIONS
// =====================

/**
 * Validates geographic coordinates
 */
export function isValidCoordinates(coords: Coordinates): boolean {
  return (
    coords.latitude >= -90 &&
    coords.latitude <= 90 &&
    coords.longitude >= -180 &&
    coords.longitude <= 180
  );
}

/**
 * Calculates distance between two points using Haversine formula
 */
export function calculateDistance(
  pointA: Coordinates,
  pointB: Coordinates,
  unit: 'km' | 'mi' = 'km'
): number {
  if (!isValidCoordinates(pointA) || !isValidCoordinates(pointB)) {
    throw new Error(GeoError.INVALID_COORDINATES);
  }

  const dLat = degToRad(pointB.latitude - pointA.latitude);
  const dLon = degToRad(pointB.longitude - pointA.longitude);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(degToRad(pointA.latitude)) *
      Math.cos(degToRad(pointB.latitude)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  let distance = EARTH_RADIUS_KM * c;

  if (unit === 'mi') distance *= 0.621371;

  return parseFloat(distance.toFixed(2));
}

/**
 * Checks if two locations are within specified proximity
 */
export function isWithinProximity(
  locationA: Coordinates,
  locationB: Coordinates,
  threshold: ProximityThreshold | number = 'personal'
): boolean {
  const thresholdKm =
    typeof threshold === 'number' ? threshold : PROXIMITY_THRESHOLDS[threshold];

  const distance = calculateDistance(locationA, locationB);
  return distance <= thresholdKm;
}

/**
 * Calculates emotional resonance-adjusted distance
 */
export async function getResonanceAdjustedDistance(
  pointA: Coordinates,
  pointB: Coordinates,
  resonanceLevel: string = 'current'
): Promise<number> {
  try {
    const [resonanceA, resonanceB] = await Promise.all([
      getLocationResonance(pointA, resonanceLevel),
      getLocationResonance(pointB, resonanceLevel),
    ]);

    const baseDistance = calculateDistance(pointA, pointB);
    const resonanceFactor = calculateResonanceFactor(resonanceA, resonanceB);

    // Apply emotional weighting (places with high resonance feel "closer")
    return baseDistance * (1 - resonanceFactor * 0.2);
  } catch (error) {
    if (typeof console !== 'undefined') {
      console.warn('[geo] resonance_distance_fallback', error);
    }
    // Fallback to physical distance
    return calculateDistance(pointA, pointB);
  }
}

// =====================
// LOCATION RESONANCE
// =====================

/**
 * Fetches emotional resonance for a location
 */
export async function getLocationResonance(
  coords: Coordinates,
  resonanceLevel: string = 'current',
  useCache: boolean = true
): Promise<LocationResonance> {
  if (!isValidCoordinates(coords)) {
    throw new Error(GeoError.INVALID_COORDINATES);
  }

  const cacheKey = `resonance_${resonanceLevel}_${coords.latitude}_${coords.longitude}`;

  // Try cache first
  if (useCache) {
    const cached = cacheApi.get
      ? (cacheApi.get(cacheKey) as LocationResonance | undefined)
      : undefined;
    if (cached) {
      return cached;
    }
  }

  try {
    // Fetch from resonance service with timeout
    const resonance = await Promise.race([
      // Cast to any because ResonanceCache typings don't expose .get()
      (ResonanceCache as any).get(coords, resonanceLevel),
      new Promise<LocationResonance>((_, reject) =>
        setTimeout(
          () => reject(new Error(GeoError.TIMEOUT)),
          RESONANCE_FETCH_TIMEOUT
        )
      ),
    ]);

    cacheApi.set?.(cacheKey, resonance, MAX_CACHE_AGE);
    return resonance;
  } catch {
    // Fallback to Miss Triv's static resonance data if available
    try {
      const fallbackResonance = await (ResonanceCache as any).getFallback(coords);
      cacheApi.set?.(cacheKey, fallbackResonance, MAX_CACHE_AGE / 2); // Shorter cache for fallback
      return fallbackResonance;
    } catch {
      // Absolute fallback: neutral-but-safe resonance
      const fallback: LocationResonance = {
        // These fields are inferred from usage; extra fields (if any) are ignored
        mood: 0.5,
        energy: 0.5,
        safety: 0.8,
      } as LocationResonance;

      cacheApi.set?.(cacheKey, fallback, MAX_CACHE_AGE / 4);
      return fallback;
    }
  }
}

/**
 * Calculates resonance compatibility factor between two locations (0-1)
 */
export function calculateResonanceFactor(
  resonanceA: LocationResonance,
  resonanceB: LocationResonance
): number {
  const moodDiff = Math.abs(resonanceA.mood - resonanceB.mood);
  const energyDiff = Math.abs(resonanceA.energy - resonanceB.energy);
  const safetyDiff = Math.abs(resonanceA.safety - resonanceB.safety);

  // Weighted average with safety being most important
  const totalDiff = moodDiff * 0.3 + energyDiff * 0.3 + safetyDiff * 0.4;
  return 1 - totalDiff; // Higher value = more compatible
}

// =====================
// USER LOCATION SERVICES
// =====================

/**
 * Gets user's current location with resonance data
 */
export async function getUserLocation(
  options: PositionOptions = {}
): Promise<GeoLocation> {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error(GeoError.POSITION_UNAVAILABLE));
      return;
    }

    const success = async (position: GeolocationPosition) => {
      try {
        const coords = position.coords;
        const location: Coordinates = {
          latitude: coords.latitude,
          longitude: coords.longitude,
          accuracy: coords.accuracy,
          timestamp: position.timestamp,
        };

        // Get resonance data without blocking
        const resonancePromise = getLocationResonance(location).catch(
          () => null
        );

        // Get location name from CartElle
        const namePromise = getLocationName(location).catch(
          () => undefined
        );

        const [resonance, name] = await Promise.all([
          resonancePromise,
          namePromise,
        ]);

        resolve({
          ...location,
          name: emotionalTruncate(name || 'Current Location', {
            maxLength: 80,
            preferSentenceBoundary: false,
          }),
          resonance: resonance || undefined,
        });
      } catch (error) {
        reject(error);
      }
    };

    const error = (err: GeolocationPositionError) => {
      switch (err.code) {
        case err.PERMISSION_DENIED:
          reject(new Error(GeoError.PERMISSION_DENIED));
          break;
        case err.POSITION_UNAVAILABLE:
          reject(new Error(GeoError.POSITION_UNAVAILABLE));
          break;
        case err.TIMEOUT:
          reject(new Error(GeoError.TIMEOUT));
          break;
        default:
          // No UNKNOWN_ERROR enum member – use string literal instead
          reject(new Error('UNKNOWN_ERROR'));
      }
    };

    navigator.geolocation.getCurrentPosition(success, error, {
      maximumAge: 15000,
      timeout: 10000,
      ...options,
    });
  });
}

/**
 * Gets emotional place name from CartElle service
 */
export async function getLocationName(
  coords: Coordinates,
  emotionalTone: 'calm' | 'poetic' | 'technical' = 'calm'
): Promise<string> {
  const cacheKey = `location_name_${emotionalTone}_${coords.latitude}_${coords.longitude}`;
  const cached = cacheApi.get
    ? (cacheApi.get(cacheKey) as string | undefined)
    : undefined;
  if (cached) return cached;

  try {
    // In production, this would call CartElle's emotional naming service
    const response = await fetch(
      `/api/cart-elle/name?lat=${coords.latitude}&lon=${coords.longitude}&tone=${emotionalTone}`
    );

    if (!response.ok) throw new Error('Service unavailable');

    const { name } = await response.json();
    cacheApi.set?.(cacheKey, name, MAX_CACHE_AGE);
    return name;
  } catch {
    // Fallback to reverse geocoding
    return reverseGeocode(coords);
  }
}

// =====================
// UTILITIES
// =====================

/**
 * Converts degrees to radians
 */
function degToRad(degrees: number): number {
  return degrees * (Math.PI / 180);
}

/**
 * Basic reverse geocoding fallback
 */
async function reverseGeocode(coords: Coordinates): Promise<string> {
  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${coords.latitude}&lon=${coords.longitude}`
    );

    const data = await response.json();
    return data.display_name || 'Unknown Location';
  } catch {
    return `Location (${coords.latitude.toFixed(
      4
    )}, ${coords.longitude.toFixed(4)})`;
  }
}

/**
 * Tracks location resonance patterns for user
 */
export async function recordLocationResonance(
  coords: Coordinates,
  resonance: LocationResonance
): Promise<void> {
  const soulprintId = getSoulprint();
  if (!soulprintId) return;

  try {
    // Send to Oracle for long-term resonance mapping
    await fetch('/api/oracle/record-resonance', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        soulprintId,
        coords,
        resonance,
        timestamp: Date.now(),
      }),
    });
  } catch (error) {
    try {
      const history = JSON.parse(
        localStorage.getItem('resonanceHistory') || '[]'
      );
      history.push({ coords, resonance, timestamp: Date.now() });
      localStorage.setItem(
        'resonanceHistory',
        JSON.stringify(history.slice(-100))
      );
    } catch {
      // Swallow localStorage failures silently – last line of defence
    }
  }
}

// =====================
// ERROR HANDLING UTILITIES
// =====================

/**
 * Converts geo errors to user-friendly messages
 */
export function getFriendlyGeoError(error: Error | GeoError): string {
  const errorMsg = typeof error === 'string' ? error : error.message;

  switch (errorMsg) {
    case GeoError.PERMISSION_DENIED:
      return 'Location access is needed to personalize your experience. You can enable it in your browser settings.';
    case GeoError.POSITION_UNAVAILABLE:
      return 'Location services are currently unavailable. Please try again later.';
    case GeoError.TIMEOUT:
      return 'Finding your location is taking longer than expected. Please check your connection.';
    case GeoError.RESONANCE_UNAVAILABLE:
      return "Emotional resonance data isn't available for this location yet.";
    case GeoError.INVALID_COORDINATES:
      return 'The provided location coordinates are invalid.';
    default:
      return "We're having trouble with location services. Our team has been notified.";
  }
}
