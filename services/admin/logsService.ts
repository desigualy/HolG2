// services/admin/logsService.ts
import { createClient } from '@/lib/supabase/server';
import { LogEntry, LogLevel } from '@/types/logs';

const TABLE_NAME = 'logs';

interface FetchLogsOptions {
  level?: LogLevel | 'all';
  search?: string;
  page?: number;
  perPage?: number;
  sort?: string;
  order?: 'asc' | 'desc';
}

export async function fetchLogs({
  level = 'all',
  search = '',
  page = 1,
  perPage = 25,
  sort = 'timestamp',
  order = 'desc'
}: FetchLogsOptions) {
  const supabase = createClient();
  
  try {
    // Calculate pagination
    const from = (page - 1) * perPage;
    const to = from + perPage - 1;

    let query = supabase
      .from(TABLE_NAME)
      .select('*', { count: 'exact' })
      .range(from, to);

    // Apply level filter
    if (level && level !== 'all') {
      query = query.eq('level', level);
    }

    // Apply search filter
    if (search) {
      query = query.or(`message.ilike.%${search}%,path.ilike.%${search}%`);
    }

    // Apply sorting
    if (sort) {
      query = query.order(sort, { ascending: order === 'asc' });
    } else {
      query = query.order('timestamp', { ascending: false });
    }

    const { data, error, count } = await query;

    if (error) throw error;

    return {
      logs: data as LogEntry[],
      totalCount: count || 0,
      error: null
    };
  } catch (error: any) {
    console.error('Error fetching logs:', error);
    return {
      logs: [],
      totalCount: 0,
      error: {
        message: error.message || 'Failed to fetch logs',
        code: error.code || 'UNKNOWN'
      }
    };
  }
}