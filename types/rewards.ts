// types/rewards.ts
//
// Rewards / loyalty / earning opportunities domain types.
//
// These are used by:
// - services/rewardsService.ts
// - Profile > Rewards screens (e.g. EarningOpportunities.tsx)
// - Booking and activity flows that grant or redeem points.
//
// No mocks, no any, no runtime side effects.

import type { BookingSummary } from './booking';

export type RewardProgramKind = 'points' | 'tiered' | 'cashback';

export interface RewardProgram {
  id: string;
  code: string; // e.g. "HG2-LOYALTY"
  name: string;
  description?: string;
  kind: RewardProgramKind;
  currency: string; // e.g. "HXP" (Holiday XP) or "GBP"
  createdAt: string; // ISO
  updatedAt: string; // ISO
}

/**
 * Earning opportunity shown in Profile > Rewards > Earning Opportunities.
 * This is what the UI component typically lists and filters.
 */
export interface RewardEarningOpportunity {
  id: string;
  programId: string;
  title: string;
  description?: string;
  /**
   * Number of points/credits that can be earned.
   */
  rewardAmount: number;
  /**
   * Optional currency if non-points (e.g. cashback).
   */
  rewardCurrency?: string;
  /**
   * Category shown in UI filters.
   */
  category:
    | 'booking'
    | 'profile_completion'
    | 'community'
    | 'referral'
    | 'feedback'
    | 'promotion'
    | (string & {});
  /**
   * Whether this is currently available to the user.
   */
  isActive: boolean;
  /**
   * Optional date window (e.g. for promos).
   */
  startsAt?: string; // ISO
  endsAt?: string;   // ISO
  /**
   * Optional deep link / route for the action.
   */
  actionUrl?: string;
  /**
   * Short machine-readable code for automation.
   */
  actionCode?:
    | 'complete_profile'
    | 'first_booking'
    | 'submit_review'
    | 'join_forum'
    | 'invite_friend'
    | (string & {});
  /**
   * Extra arbitrary metadata.
   */
  metadata?: Record<string, unknown>;
}

/**
 * Legacy alias often referenced as RewardEarningOpportunity/type_RewardEarningOpportunity.
 * This keeps older imports compiling without stubs.
 */
export type type_RewardEarningOpportunity = RewardEarningOpportunity;

export type RewardTransactionType =
  | 'earn'
  | 'redeem'
  | 'expire'
  | 'adjust';

export interface RewardTransaction {
  id: string;
  programId: string;
  userId: string;
  type: RewardTransactionType;
  amount: number;
  currency: string;
  createdAt: string; // ISO
  bookingId?: string;
  source?: string; // e.g. 'booking', 'manual_adjustment'
  description?: string;
  meta?: Record<string, unknown>;
}

export interface RewardBalance {
  programId: string;
  userId: string;
  /**
   * Spendable points/credits.
   */
  available: number;
  /**
   * Pending points not yet cleared (e.g. until trip completion).
   */
  pending: number;
  /**
   * Points scheduled to expire soon.
   */
  expiringSoon?: number;
  /**
   * Tier label, if the program is tiered.
   */
  tier?: string;
  updatedAt: string; // ISO
}

/**
 * Redemption option presented to the user at checkout.
 */
export interface RewardRedemptionOption {
  id: string;
  programId: string;
  label: string;
  description?: string;
  /**
   * Cost in points/credits.
   */
  costAmount: number;
  costCurrency: string;
  /**
   * Benefit to the user (e.g. discount).
   */
  valueAmount: number;
  valueCurrency: string;
  /**
   * Whether this redemption applies to the full booking or partial.
   */
  scope: 'booking_total' | 'per_person' | 'addon';
}

/**
 * Combined summary as shown on Profile > Rewards dashboard.
 */
export interface RewardsSummary {
  program: RewardProgram;
  balance: RewardBalance;
  recentTransactions: RewardTransaction[];
  upcomingEarnings?: RewardEarningOpportunity[];
  /**
   * Optional booking summaries associated with recent earnings.
   */
  relatedBookings?: BookingSummary[];
}
