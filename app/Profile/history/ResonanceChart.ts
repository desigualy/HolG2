// app/Profile/history/ResonanceChart.ts

/**
 * Logical model and helpers for resonance-over-time charts.
 *
 * The UI layer should use these helpers to map raw resonance points
 * into a chart-friendly structure with basic statistics.
 */

import type {
  ResonanceTimelinePoint,
  TravelHistoryTrip,
} from '@/services/historyService';

export interface ResonanceChartPoint {
  x: string; // ISO date or label
  score: number; // 0–100
}

export interface ResonanceChartSummary {
  points: ResonanceChartPoint[];
  averageScore: number | null;
  highestScore: number | null;
  lowestScore: number | null;
}

/**
 * Clamps resonance scores to the expected 0–100 range.
 */
function clampScore(score: number): number {
  if (!Number.isFinite(score)) return 0;
  if (score < 0) return 0;
  if (score > 100) return 100;
  return score;
}

/**
 * Builds a chart model from a canonical ResonanceTimelinePoint[]
 * – for example, a 30-day emotional trend.
 */
export function buildResonanceChartFromTimeline(
  timeline: ResonanceTimelinePoint[],
): ResonanceChartSummary {
  const points: ResonanceChartPoint[] = timeline.map((point) => ({
    x: String(point.day),
    score: clampScore(point.score),
  }));

  if (points.length === 0) {
    return {
      points: [],
      averageScore: null,
      highestScore: null,
      lowestScore: null,
    };
  }

  const scores = points.map((p) => p.score);
  const total = scores.reduce((sum, v) => sum + v, 0);
  const averageScore = Math.round((total / scores.length) * 10) / 10;
  const highestScore = Math.max(...scores);
  const lowestScore = Math.min(...scores);

  return {
    points,
    averageScore,
    highestScore,
    lowestScore,
  };
}

/**
 * Convenience helper that builds a simple resonance timeline from
 * a list of trips by projecting each trip onto a single point.
 * This keeps the logic here and allows the UI to stay dumb.
 */
export function buildResonanceChartFromTrips(
  trips: TravelHistoryTrip[],
): ResonanceChartSummary {
  const timeline: ResonanceTimelinePoint[] = trips.map((trip, index) => ({
    day: index + 1,
    score: clampScore(
      typeof trip.resonanceScore === 'number' ? trip.resonanceScore : 0,
    ),
  }));

  return buildResonanceChartFromTimeline(timeline);
}

// Backwards-compatible callable export – replaces the old stub.
export const ResonanceChart = buildResonanceChartFromTimeline;

export default ResonanceChart;
