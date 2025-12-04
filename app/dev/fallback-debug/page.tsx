// app/dev/fallback-debug/page.tsx

import React from 'react';
import type { Metadata } from 'next';
import FallbackLogViewer, {
  FallbackLogEntry,
  FallbackLevel,
} from '@/components/dev/FallbackLogViewer';
import { createClient } from '@/lib/supabase/server';

export const metadata: Metadata = {
  title: 'Fallback Debug | HolidayGo2 Dev',
  description: 'Inspect internal fallback logs and error traces.',
};

// This is the ONLY shape Next allows for page props:
// params/searchParams are optional, nothing else.
export interface PageProps {
  params?: Record<string, string>;
  searchParams?: {
    level?: string;
  };
}

const TABLE_NAME = 'logs';

function normaliseLevel(raw: unknown): FallbackLevel {
  const value = String(raw ?? 'info').toLowerCase();

  if (value === 'warn') return 'warn';
  if (value === 'error' || value === 'critical') return 'error';

  // Treat unknown/debug-style levels as informational for this viewer.
  return 'info';
}

function safeTimestamp(input: unknown): string {
  if (typeof input === 'string') return input;
  if (input instanceof Date) return input.toISOString();
  if (typeof input === 'number') return new Date(input).toISOString();

  return new Date().toISOString();
}

async function loadFallbackLogs(level?: string): Promise<FallbackLogEntry[]> {
  try {
    const supabase = createClient();

    // Base query: recent logs that look like fallback activity.
    let query = supabase
      .from(TABLE_NAME)
      .select('*')
      .order('timestamp', { ascending: false })
      .limit(200);

    // Optional level filter – keep it flexible, we normalise later.
    if (level && level !== 'all') {
      query = query.eq('level', level);
    }

    // Heuristic: only show entries whose message mentions "fallback".
    query = query.ilike('message', '%fallback%');

    const { data, error } = await query;

    if (error) {
      // eslint-disable-next-line no-console
      console.error('[fallback-debug] Failed to load fallback logs:', error);
      return [];
    }

    if (!data || !Array.isArray(data)) {
      return [];
    }

    return (data as any[]).map((row) => {
      const metadata =
        (row.metadata && typeof row.metadata === 'object'
          ? (row.metadata as Record<string, unknown>)
          : {}) ?? {};

      const agent =
        (metadata.agent as string) ||
        (row.agent as string) ||
        (row.path as string) ||
        'Unknown';

      return {
        id: String(row.id),
        timestamp: safeTimestamp(row.timestamp),
        level: normaliseLevel(row.level),
        message: String(row.message ?? ''),
        agent,
        context: metadata,
        stack: (metadata.stack as string | undefined) ?? undefined,
      } as FallbackLogEntry;
    });
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('[fallback-debug] Unexpected error loading fallback logs:', error);
    return [];
  }
}

export default async function FallbackDebugPage({
  searchParams,
}: PageProps) {
  const level = searchParams?.level;
  const logs = await loadFallbackLogs(level);

  return (
    <main className="mx-auto max-w-5xl p-6">
      <header className="mb-4">
        <h1 className="text-2xl font-semibold">Fallback Debug Viewer</h1>
        <p className="mt-1 text-sm text-slate-600">
          Internal agent fallbacks and error traces for debugging the HolidayGo2
          dev environment.
        </p>
        {level && (
          <p className="mt-1 text-xs text-slate-500">
            Filtered by level:{' '}
            <span className="font-mono font-medium">{level}</span>
          </p>
        )}
      </header>

      <FallbackLogViewer logs={logs} />
    </main>
  );
}
