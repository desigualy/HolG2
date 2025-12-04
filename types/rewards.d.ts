// types/rewards.d.ts
export interface RewardsData {
  points: number;
  totalPointsEarned: number;
  pointsExpiring: number;
  tier: string;
  nextTier: string;
  pointsNeeded: number;
  journeys: number;
  lastEarned: string;
}

export interface Reward {
  id: string;
  title: string;
  shortDescription: string;
  longDescription: string;
  pointsRequired: number;
  imageUrl?: string;
  tags?: string[];
  validity: string;
}

export interface EarningOpportunity {
  id: string;
  title: string;
  description: string;
  points: number;
  icon: string;
  activated: boolean;
}

export interface Redemption {
  id: string;
  reward: string;
  date: string;
  points: number;
  status: 'completed' | 'pending' | 'expired';
}