// types/journey.d.ts
import { type TravelMood, type ResonanceVector, type JourneyItinerary } from '@/types/agents';

export interface DreamweaverRequest {
  mood: TravelMood;
  resonanceVector: ResonanceVector;
  oracleTone: string;
  parameters: Record<string, any>;
  sessionToken: string;
  soulprint: string;
  poeticIntensity: number;
  detailLevel: number;
}

export interface DarkStreamRequest {
  query: string;
  depth: number;
  resonance: number;
  sessionToken: string;
  soulprint: string;
  signal?: AbortSignal;
  timeout: number;
}

export interface CartElleRequest {
  itinerary: JourneyItinerary;
  resonance: number;
  sessionToken: string;
  soulprint: string;
}