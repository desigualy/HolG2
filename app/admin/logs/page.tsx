// app/admin/logs/page.tsx
// 'use server'; // removed – page is already a server component

import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import LogsTable from '@/components/admin/LogsTable';
import type { LogLevel } from '@/types/logs';
import { Metadata } from 'next';
import { getAdminSession } from '@/lib/auth/admin-session';
import { Suspense } from 'react';
import LogsTableSkeleton from '@/components/admin/skeletons/LogsTableSkeleton';
import LogsFilters from '@/components/admin/LogsFilters';
import LogsToolbar from '@/components/admin/LogsToolbar';
import LogsPagination from '@/components/admin/LogsPagination';
import { fetchLogs } from '@/services/admin/logsService';

// Loosen typing at the boundary – keep internals strict
const LogsTableAny: any = LogsTable;

export const metadata: Metadata = {
  title: 'System Logs | HolidayGo2 Admin',
  description: 'Administrative interface for monitoring system logs',
};

interface LogsPageProps {
  searchParams?: {
    level?: string;
    search?: string;
    page?: string;
    per_page?: string;
    sort?: string;
    order?: 'asc' | 'desc';
  };
}

export default async function AdminLogsPage({ searchParams }: LogsPageProps) {
  const session = await getAdminSession();
  if (!session) redirect('/login');

  // Parse query parameters with defaults
  const rawLevel = searchParams?.level;
  const level: 'all' | LogLevel | undefined =
    (rawLevel as 'all' | LogLevel | undefined) ?? 'all';

  const search = searchParams?.search || '';
  const page = parseInt(searchParams?.page || '1', 10);
  const perPage = parseInt(searchParams?.per_page || '25', 10);
  const sort = searchParams?.sort || 'timestamp';
  const order = searchParams?.order || 'desc';

  // Fetch logs with pagination
  const { logs, totalCount, error } = await fetchLogs({
    level,
    search,
    page,
    perPage,
    sort,
    order,
  });

  if (error) {
    console.error('Error fetching logs:', error);
    return (
      <div className="p-6">
        <h1 className="text-2xl font-bold mb-4">System Logs</h1>
        <div
          className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative"
          role="alert"
        >
          <strong>Error loading logs:</strong>{' '}
          {error.message || 'Unknown error'}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">System Logs</h1>
        <LogsToolbar />
      </div>

      <LogsFilters currentLevel={level ?? 'all'} searchQuery={search} />

      <div className="mt-4 overflow-hidden rounded-lg border border-gray-200 bg-white shadow">
        <Suspense fallback={<LogsTableSkeleton />}>
          <LogsTableAny logs={logs} sortColumn={sort} sortOrder={order} />
        </Suspense>
      </div>

      <LogsPagination
        currentPage={page}
        totalPages={Math.ceil(totalCount / perPage)}
        totalItems={totalCount}
        perPage={perPage}
      />
    </div>
  );
}
