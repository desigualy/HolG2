// types/rewards.ts

// High-level snapshot of a user's rewards account
export interface RewardsData {
  points: number;
  totalPointsEarned: number;
  pointsExpiring: number;
  tier: string;
  nextTier: string;
  pointsNeeded: number;
  journeys: number;
  lastEarned: string; // ISO datetime string
}

// A single redeemable reward
export interface Reward {
  id: string;
  title: string;
  shortDescription: string;
  longDescription: string;
  pointsRequired: number;
  imageUrl: string;
  tags?: string[];     // optional – service uses r.tags?.includes(...)
  validity: string;    // ISO date or human-readable
}

// Ways user can earn more points
export interface EarningOpportunity {
  id: string;
  title: string;
  description: string;
  points: number;
  icon: string;        // icon key for UI
  activated: boolean; // whether user has already engaged
}

// Backwards-compatible alias used by rewardsService + legacy callsites
export type RewardEarningOpportunity = EarningOpportunity;

// Past redemptions
export interface Redemption {
  id: string;
  reward: string;      // reward display name
  date: string;        // ISO datetime string
  points: number;
  status: string;      // e.g. 'completed', 'pending', etc.
}

// ---------------------------------------------------------------------------
// Earning opportunities service – TODO: wire to real backend (Supabase/etc.)
// ---------------------------------------------------------------------------

/**
 * Core fetcher for earning opportunities.
 * For now this returns an empty list but preserves the correct contract.
 * Replace the body with a real Supabase or API call when the table is ready.
 */
export async function listEarningOps(
  userId?: string,
): Promise<RewardEarningOpportunity[]> {
  // eslint-disable-next-line no-console
  console.warn(
    '[rewardsService] listEarningOps called before backend wiring – returning empty list.',
    { userId },
  );

  // When you’ve got a `reward_earning_opportunities` table, this becomes:
  // const { data, error } = await supabase.from('reward_earning_opportunities')
  //   .select('*')
  //   .eq('user_id', userId);
  // if (error) throw error;
  // return (data ?? []) as RewardEarningOpportunity[];

  return [];
}

/**
 * Alias to keep older callsites happy – prefer listEarningOps going forward.
 */
export async function getEarningOpportunities(
  userId?: string,
): Promise<RewardEarningOpportunity[]> {
  return listEarningOps(userId);
}

/**
 * Legacy name expected by some components – forwards to listEarningOps.
 */
export async function fetchEarningOpportunities(
  userId?: string,
): Promise<RewardEarningOpportunity[]> {
  return listEarningOps(userId);
}
