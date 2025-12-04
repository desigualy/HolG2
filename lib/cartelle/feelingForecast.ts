export interface FeelingForecastPoint {
  label: string;
  expectedScore: number; // 0–100
}

export function normaliseForecast(points: FeelingForecastPoint[]): FeelingForecastPoint[] {
  return points.map((p) => ({
    ...p,
    expectedScore: Math.max(0, Math.min(100, p.expectedScore)),
  }));
}
