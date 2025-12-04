// components/admin/monitoringService.ts
import { createClient } from '@/lib/supabase/server';
import type { SystemMetrics } from '@/types/admin';

/**
 * Fetch live system metrics from Supabase.
 *
 * Expects a PostgreSQL function:
 *   create or replace function get_system_metrics() returns jsonb ...
 *
 * That function should return a payload matching `SystemMetrics`.
 */
export async function fetchSystemMetrics(): Promise<SystemMetrics> {
  const supabase = createClient();

  const { data, error } = await supabase.rpc<SystemMetrics>(
    'get_system_metrics',
  );

  if (error) {
    console.error('Error fetching system metrics:', error);
    throw new Error(
      error.message || 'Failed to fetch system metrics from Supabase',
    );
  }

  if (!data) {
    throw new Error(
      'No system metrics returned from get_system_metrics Supabase RPC',
    );
  }

  return data;
}
