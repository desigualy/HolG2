// hooks/system/useSystemHealth.ts

export type SystemHealthStatus = "healthy" | "degraded" | "critical" | "unknown";

export interface SystemHealthSummary {
  status: SystemHealthStatus;
  lastCheck: Date | null;
  issues: string[];
}

/**
 * Temporary stub for Captain F@il-Safe.
 * Replace with real DeepSeek logic when ready.
 */
export function useSystemHealth(): SystemHealthSummary {
  return {
    status: "unknown",
    lastCheck: null,
    issues: []
  };
}

export default useSystemHealth;
