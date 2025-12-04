// types/user.ts
export interface UserWithRole {
  id: string;
  email: string;
  full_name: string | null;
  avatar_url: string | null;
  role: string;
  status: 'active' | 'inactive' | 'suspended' | 'pending';
  created_at: string;
  last_sign_in_at: string | null;
  is_admin: boolean;
  metadata?: Record<string, any>;
}

// --- Cognitive load typing used by utils/date, neurodiverseTime, resonanceUtils ---

export type CognitiveLoadLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export interface CognitiveLoadSnapshot {
  level: CognitiveLoadLevel;
  score: number; // 0–100
  at: string;    // ISO timestamp
}
