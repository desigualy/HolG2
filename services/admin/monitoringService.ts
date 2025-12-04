// services/admin/monitoringService.ts
//
// System monitoring service for the Admin dashboard.
//
// Design constraints:
// - Runs on the server (used by app/admin/monitoring/page.tsx).
// - Uses Supabase `logs` table as a real data source.
// - Never throws; returns a structurally safe metrics object
//   even when the database is unhealthy.
// - Return type is kept as `any` so callers can evolve their
//   `SystemMetrics` typing without fighting this module.

import { createClient } from '@/lib/supabase/server';

type LogLevel = 'debug' | 'info' | 'warn' | 'error' | 'critical';

interface LogRow {
  id: string;
  timestamp: string;
  level: LogLevel;
}

/**
 * Local structural mirror of the admin SystemMetrics shape.
 * We keep this here to avoid coupling to partially-upgraded
 * types modules.
 */
interface SystemMetricsLike {
  cpuUsage: number; // 0–100
  memoryUsage: number; // 0–100
  networkTraffic: number; // MB/s
  database: {
    status: 'online' | 'offline' | 'degraded';
    latency: number; // ms
    connections: number;
  };
  activeSessions: {
    id: string;
    user: string;
    device: string;
    location: {
      city: string;
      country: string;
    };
    ip: string;
    duration: string;
    agent: string;
  }[];
  errorRates: {
    timestamp: string;
    errors: number;
    warnings: number;
  }[];
  latency: {
    timestamp: string;
    api: number;
    database: number;
    network: number;
  }[];
}

/**
 * Fetch a snapshot of system metrics for the admin dashboard.
 *
 * NOTE: This function is intentionally conservative; it does not
 * try to introspect actual CPU/memory of the runtime, as that
 * is not reliably available in Edge/serverless environments.
 * Instead, it focuses on DB health and log-derived stats.
 */
export async function fetchSystemMetrics(): Promise<any> {
  const supabase = createClient();
  const now = new Date();
  const nowIso = now.toISOString();

  let dbStatus: SystemMetricsLike['database']['status'] = 'offline';
  let dbLatency = 0;
  let dbConnections = 0;

  let recentLogs: LogRow[] = [];
  let totalCount = 0;

  // --- Phase 1: probe database health & logs -------------------

  try {
    const start = Date.now();
    const { data, error, count } = await supabase
      .from('logs')
      .select('id,timestamp,level', { count: 'exact' })
      .order('timestamp', { ascending: false })
      .limit(200);

    dbLatency = Date.now() - start;

    if (error) {
      console.error('[monitoringService] Failed to query logs:', error);
      dbStatus = 'degraded';
    } else {
      dbStatus = 'online';
      recentLogs = (data ?? []) as LogRow[];
      totalCount = count ?? data?.length ?? 0;
      // We don't have direct connection count – treat row count
      // as a coarse proxy for "activity"
      dbConnections = Math.min(100, totalCount);
    }
  } catch (err) {
    console.error('[monitoringService] Unexpected error querying logs:', err);
    dbStatus = 'offline';
  }

  // --- Phase 2: derive error rate series -----------------------

  const errorsByBucket = new Map<string, { errors: number; warnings: number }>();

  for (const log of recentLogs) {
    const ts = log.timestamp ? new Date(log.timestamp) : now;
    // Bucket by 5-minute window
    const bucketKey = new Date(
      ts.getFullYear(),
      ts.getMonth(),
      ts.getDate(),
      ts.getHours(),
      Math.floor(ts.getMinutes() / 5) * 5,
      0,
      0,
    ).toISOString();

    const existing =
      errorsByBucket.get(bucketKey) ?? { errors: 0, warnings: 0 };

    if (log.level === 'error' || log.level === 'critical') {
      existing.errors += 1;
    } else if (log.level === 'warn') {
      existing.warnings += 1;
    }

    errorsByBucket.set(bucketKey, existing);
  }

  const errorRates = Array.from(errorsByBucket.entries())
    .sort(([a], [b]) => (a < b ? -1 : 1))
    .map(([timestamp, counts]) => ({
      timestamp,
      errors: counts.errors,
      warnings: counts.warnings,
    }));

  // --- Phase 3: latency series ---------------------------------

  const latency = [
    {
      timestamp: nowIso,
      api: 0, // No direct API timing yet – reserved for future use
      database: dbLatency,
      network: 0,
    },
  ];

  // --- Phase 4: active sessions placeholder --------------------
  //
  // We do not currently have a stable, canonised sessions table.
  // Represent "no active sessions" explicitly so the UI behaves
  // predictably and can evolve later.

  const activeSessions: SystemMetricsLike['activeSessions'] = [];

  // --- Phase 5: top-level CPU/memory/network -------------------
  //
  // Without reliable process metrics in Edge/serverless, we keep
  // these as neutral baselines. They can later be wired to a real
  // telemetry feed without changing the dashboard contract.

  const metrics: SystemMetricsLike = {
    cpuUsage: 0,
    memoryUsage: 0,
    networkTraffic: 0,
    database: {
      status: dbStatus,
      latency: dbLatency,
      connections: dbConnections,
    },
    activeSessions,
    errorRates,
    latency,
  };

  return metrics;
}

export default {
  fetchSystemMetrics,
};
