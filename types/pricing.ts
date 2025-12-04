// types/pricing.ts
//
// Pricing and breakdown domain types:
//
// - Base + tax + fee breakdowns
// - Per-person / per-night calculations
// - Integration with offers and predictions

import type { PriceBreakdownItem } from './booking';
import type { Offer } from './offers';
import type { PricePrediction } from './emotional';

export type PricingMode =
  | 'per_person'
  | 'per_room'
  | 'per_booking';

export type TaxKind =
  | 'vat'
  | 'city_tax'
  | 'resort_fee'
  | 'airport_fee'
  | 'service_charge'
  | 'other';

export interface TaxComponent {
  kind: TaxKind;
  label: string;
  amount: number;
  currency: string;
  includedInPrice: boolean;
}

/**
 * Fee components such as baggage, seat selection, etc.
 */
export interface FeeComponent {
  code: string;
  label: string;
  amount: number;
  currency: string;
  optional: boolean;
}

/**
 * Core price breakdown for a holiday or booking.
 */
export interface PriceBreakdown {
  currency: string;
  /**
   * Base package price before taxes/fees/offers.
   */
  baseAmount: number;
  /**
   * Taxes applied to the base amount.
   */
  taxes: TaxComponent[];
  /**
   * Non-tax fees (baggage, seat, transfers, etc.).
   */
  fees: FeeComponent[];
  /**
   * Negative amounts representing discounts from offers.
   */
  discounts: PriceBreakdownItem[];
  /**
   * Final amount after taxes, fees, and discounts.
   */
  totalAmount: number;
}

/**
 * Per-person pricing breakdown derived from PriceBreakdown.
 */
export interface PerPersonPricing {
  currency: string;
  totalPerPerson: number;
  /**
   * Number of people assumed in this calculation.
   */
  peopleCount: number;
}

/**
 * Dynamic pricing rule definition used in admin/config.
 */
export interface DynamicPricingRule {
  id: string;
  label: string;
  /**
   * Route or scope this applies to (e.g. "LON-BCN-flight").
   */
  scope?: string;
  /**
   * 0–1 factor applied to base price (1.1 = +10%, 0.9 = -10%).
   */
  multiplier: number;
  /**
   * Optional maximum allowed uplift/discount in currency units.
   */
  maxDeltaAmount?: number;
  /**
   * Optional tags used for routing (e.g. "last_minute", "peak").
   */
  tags?: string[];
}

/**
 * Result of applying dynamic pricing and offers to a base price.
 */
export interface PricingResult {
  baseCurrency: string;
  baseAmount: number;
  breakdown: PriceBreakdown;
  perPerson?: PerPersonPricing;
  appliedOffers?: Offer[];
  rulesApplied?: DynamicPricingRule[];
  prediction?: PricePrediction;
}

/**
 * Inputs required to compute a price for a cart/booking.
 */
export interface PricingInput {
  currency: string;
  baseAmount: number;
  mode: PricingMode;
  /**
   * Context for per-person/per-night calculations.
   */
  passengers: number;
  nights?: number;
  /**
   * Additional components.
   */
  taxes?: TaxComponent[];
  fees?: FeeComponent[];
  /**
   * Offers to evaluate and apply.
   */
  candidateOffers?: Offer[];
}
