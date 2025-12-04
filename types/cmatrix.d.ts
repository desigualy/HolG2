// types/cmatrix.d.ts
import { type ResonanceHistoryPoint } from '@/types/agents';

export interface CmatrixActivationRequest {
  duration: number;
  intensity: number;
  soulprint: string;
  resonanceHistory: ResonanceHistoryPoint[];
}