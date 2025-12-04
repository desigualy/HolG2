// types/travel.d.ts
//
// Travel preference, style, and recommendation domain types.
//
// This is a declaration file (types only, no runtime JS).
// Used by:
// - recommendation engine (Oracle, Ms Trav-Elle, CARTA)
// - profile travel preferences
// - "because you liked..." style suggestions.

import type { JourneyRequest } from './journey';
import type { HolidayPackage, HolidayDeal } from './holiday';
import type { Location } from './geo';
import type { EmotionalState } from './emotional';

/**
 * High-level travel style labels used for targeting recommendations.
 */
export type TravelStyle =
  | 'city_break'
  | 'beach'
  | 'mountain'
  | 'road_trip'
  | 'backpacking'
  | 'slow_travel'
  | 'luxury'
  | 'budget'
  | 'family'
  | 'party'
  | 'wellness'
  | 'romantic'
  | 'solo'
  | (string & {});

/**
 * Profile-level preferences, stored per user and used by the
 * recommendation engine as inputs.
 */
export interface TravelPreferences {
  userId: string;
  /**
   * List of preferred styles (e.g. "city_break", "wellness").
   */
  preferredStyles: TravelStyle[];
  /**
   * Countries the user especially wants to visit.
   */
  bucketListCountries?: string[];
  /**
   * Places the user absolutely does not want suggested.
   */
  excludedCountries?: string[];
  /**
   * Approximate annual travel budget, if provided.
   */
  annualBudgetCurrency?: string;
  annualBudgetAmount?: number;
  /**
   * Preferred trip length window.
   */
  minNights?: number;
  maxNights?: number;
  /**
   * Accessibility / comfort hints.
   */
  avoidsExtremeHeat?: boolean;
  prefersQuietLocations?: boolean;
  prefersShortFlights?: boolean;
  /**
   * Emotional / experiential flags.
   */
  travelGoals?: string[]; // e.g. ["rest", "adventure", "connection"]
  lastUpdatedAt: string;   // ISO
}

/**
 * A single recommended item for the user.
 */
export interface TravelRecommendation {
  id: string;
  userId?: string;
  /**
   * Primary ranking score, 0–1 (1 = very strong match).
   */
  score: number;
  /**
   * Optional breakdown of contributions to the score.
   */
  scoreBreakdown?: {
    preferenceMatch?: number; // 0–1
    priceFit?: number;        // 0–1
    seasonFit?: number;       // 0–1
    emotionalFit?: number;    // 0–1
  };
  /**
   * What we are recommending.
   */
  target:
    | { type: 'package'; value: HolidayPackage }
    | { type: 'deal'; value: HolidayDeal }
    | { type: 'location'; value: Location };
  /**
   * Short explanation for "why we picked this".
   */
  rationale?: string;
  /**
   * Optional emotional state this is meant to support.
   */
  targetEmotion?: EmotionalState;
  /**
   * Originating request, if any (used for re-ranking).
   */
  originRequest?: JourneyRequest;
  generatedAt: string; // ISO
}

/**
 * Legacy alias maintained for older imports:
 *
 *     import { type as TravelRecommendationType } from '@/types/travel';
 */
export type type = TravelRecommendation;

/**
 * Default export kept as a type alias so that
 * `import TravelRecommendation from '@/types/travel'`
 * can be used in type positions.
 */
export default TravelRecommendation;
