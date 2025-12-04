// types/troll.d.ts
export interface TrollScanConfig {
  forumId: string;
  depth?: 'shallow' | 'deep' | 'archive';
  timeframe?: 'recent' | 'daily' | 'weekly';
  resonance: number;
}

export interface TrollScanResult {
  id: string;
  username: string;
  threatLevel: 'low' | 'medium' | 'high' | 'critical';
  detectionReason: string;
  lastActivity: string;
  postCount: number;
  toxicityScore: number;
  sentimentScore: number;
  flaggedPosts: string[];
}