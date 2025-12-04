export type Horizon = 'short' | 'medium' | 'long';

export interface PricePoint {
  date: string;
  price: number;
}

export interface Prediction {
  destination: string;
  horizon: Horizon;
  resonanceScore: number;
  priceForecast: PricePoint[];
  demandForecast: number;
  bestTime: string;
  currency: string;
  confidence: number;
  notes: string;
  generatedAt: string;
}