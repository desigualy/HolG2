// agents/DogsBodI.ts
//
// DogsBod-i: diagnostics and recovery helper.
// This module does not talk to any external services;
// it just normalises issues so UI and logs can treat them
// in a consistent way.

export type IssueSeverity = 'info' | 'warning' | 'error' | 'critical';

export interface SystemIssue {
  id: string;
  severity: IssueSeverity;
  source: string;
  summary: string;
  details?: string;
  hint?: string;
  timestamp: string; // ISO 8601
}

export interface HealthSnapshot {
  status: 'healthy' | 'degraded' | 'down';
  score: number; // 0–100
  issues: SystemIssue[];
}

export const createIssue = (input: Omit<SystemIssue, 'timestamp'>): SystemIssue => {
  return {
    ...input,
    timestamp: new Date().toISOString(),
  };
};

export const aggregateHealth = (issues: SystemIssue[]): HealthSnapshot => {
  if (!issues || issues.length === 0) {
    return {
      status: 'healthy',
      score: 100,
      issues: [],
    };
  }

  let penalty = 0;

  for (const issue of issues) {
    switch (issue.severity) {
      case 'info':
        penalty += 1;
        break;
      case 'warning':
        penalty += 5;
        break;
      case 'error':
        penalty += 15;
        break;
      case 'critical':
        penalty += 30;
        break;
    }
  }

  const score = Math.max(0, 100 - penalty);
  let status: HealthSnapshot['status'] = 'healthy';

  if (score < 50) status = 'down';
  else if (score < 80) status = 'degraded';

  return {
    status,
    score,
    issues: issues.slice().sort((a, b) => a.timestamp.localeCompare(b.timestamp)),
  };
};

/**
 * Convenience helper for turning raw error values into SystemIssue objects.
 */
export const normaliseError = (
  err: unknown,
  source: string,
  severity: IssueSeverity = 'error'
): SystemIssue => {
  let summary = 'Unknown error';
  let details: string | undefined;

  if (err instanceof Error) {
    summary = err.message;
    details = err.stack;
  } else if (typeof err === 'string') {
    summary = err;
  } else {
    try {
      details = JSON.stringify(err);
      summary = 'Non-Error thrown';
    } catch {
      summary = 'Non-serialisable error';
    }
  }

  return createIssue({
    id: `${source}-${Date.now()}`,
    severity,
    source,
    summary,
    details,
  });
};
