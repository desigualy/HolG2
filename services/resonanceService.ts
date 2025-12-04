// types/resonance.ts

// Core resonance shape for user-level resonance metrics
export interface ResonanceData {
  overallScore: number;    // 0–100 aggregate resonance
  travelScore: number;     // 0–100 travel-specific resonance
  comfortScore: number;    // 0–100 comfort / safety resonance
  insights: string[];      // human-readable insights for UI
  lastUpdated: string;     // ISO timestamp
}
