export interface JourneyStep {
  id: string;
  userId?: string;
  path: string;
  at: string;
  meta?: Record<string, unknown>;
}

const journeyLog: JourneyStep[] = [];

export function logJourneyStep(step: JourneyStep): void {
  journeyLog.push(step);
}

export function getJourneyLog(userId?: string): JourneyStep[] {
  if (!userId) return [...journeyLog];
  return journeyLog.filter((s) => s.userId === userId);
}
