// types/trends.ts
//
// Trends / analytics domain types.
//
// Used by:
// - deals/trends panels
// - "popular this month" style components
// - admin analytics for destinations and routes.

import type { Location } from './geo';
import type { HolidayTheme } from './holiday';

export type TrendKind =
  | 'search_volume'
  | 'booking_volume'
  | 'price_drop'
  | 'price_rise'
  | 'emerging_destination'
  | 'seasonal_peak'
  | 'seasonal_lull';

export type TrendDirection = 'up' | 'down' | 'flat';

export interface TrendMetric {
  /**
   * Name of the metric, e.g. "searches", "bookings", "avg_price".
   */
  name: string;
  /**
   * Current value of the metric.
   */
  current: number;
  /**
   * Comparison value (e.g. last week / last year).
   */
  baseline?: number;
  /**
   * Percent change relative to baseline, -100 to +∞.
   */
  percentChange?: number;
}

/**
 * Core trend entity used in UI cards and admin panels.
 */
export interface Trend {
  id: string;
  kind: TrendKind;
  /**
   * Human-readable label to display in UI.
   */
  label: string;
  /**
   * 0–1 significance of this trend for ranking.
   */
  significance: number;
  direction: TrendDirection;
  metrics: TrendMetric[];
  /**
   * Optional location associated with this trend.
   */
  location?: Location;
  /**
   * Optional dominant holiday theme.
   */
  theme?: HolidayTheme;
  /**
   * Time window this trend refers to.
   */
  window: {
    from: string; // ISO date
    to: string;   // ISO date
  };
  generatedAt: string; // ISO
}

/**
 * Filter used when querying or computing trends.
 */
export interface TrendQuery {
  kind?: TrendKind | TrendKind[];
  countryCode?: string;
  theme?: HolidayTheme | HolidayTheme[];
  from?: string; // ISO date
  to?: string;   // ISO date
  limit?: number;
}

/**
 * Paginated trend result list.
 */
export interface TrendPage {
  items: Trend[];
  total: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
}
