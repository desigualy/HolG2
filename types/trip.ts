// types/trip.ts
//
// Trip / itinerary wrapper types.
// These sit above Booking/Itinerary to provide a unified "trip"
// concept to the UI and agents.

import type { Booking, BookingSummary } from './booking';
import type { Itinerary } from './emotional';
import type { JourneyPlan, JourneyOutcome } from './journey';
import type { Location } from './geo';
import type { EmotionalState as EmotionalStateCore } from './emotional';

/**
 * Canonical emotion type for trips re-exported from types/emotional.ts
 * to keep older imports working.
 */
export type EmotionalState = EmotionalStateCore;

/**
 * High-level status for a trip from the user's perspective.
 */
export type TripStatus =
  | 'planning'
  | 'booked'
  | 'in_progress'
  | 'completed'
  | 'cancelled';

/**
 * A draft trip before booking is completed.
 */
export interface TripDraft {
  id: string;
  userId: string;
  createdAt: string; // ISO
  updatedAt: string; // ISO
  /**
   * Optional journey plan the draft is based on.
   */
  journeyPlan?: JourneyPlan;
  /**
   * Provisional title chosen by the user.
   */
  title?: string;
  /**
   * Editable notes (e.g. "take mum's passport").
   */
  notes?: string;
  /**
   * Optional target emotional state for this trip.
   */
  targetEmotion?: EmotionalState;
}

/**
 * Concrete trip tying together booking, itinerary, and emotional overlays.
 */
export interface Trip {
  id: string;
  userId: string;
  status: TripStatus;
  /**
   * Primary booking for this trip.
   */
  booking: Booking;
  /**
   * Optional additional bookings (e.g. add-on hotels).
   */
  extraBookings?: Booking[];
  /**
   * Derived summary for quick listing.
   */
  summary: BookingSummary;
  /**
   * The main itinerary used by the trip viewer.
   */
  itinerary?: Itinerary;
  /**
   * Canonical journey outcome that led to this trip.
   */
  journeyOutcome?: JourneyOutcome;
  /**
   * Primary origin/destination for UI chips.
   */
  origin?: Location | string;
  destination?: Location | string;
  /**
   * Emotional track over the course of the trip, used by Heal
   * and soulprint continuity.
   */
  emotionalTrack?: EmotionalState[];
  createdAt: string; // ISO
  updatedAt: string; // ISO
}

/**
 * Legacy alias for older modules that imported `type` from this module:
 *
 *     import { type as TripType } from '@/types/trip';
 */
export type type = Trip;

/**
 * Lightweight filter for trip listing endpoints.
 */
export interface TripSearchFilters {
  userId?: string;
  status?: TripStatus | TripStatus[];
  fromDate?: string; // ISO date
  toDate?: string;   // ISO date
}

/**
 * Paginated trip page for Profile / Trips screens.
 */
export interface TripPage {
  items: Trip[];
  page: number;
  pageSize: number;
  total: number;
  hasMore: boolean;
}
