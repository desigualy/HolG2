// services/admin/errorService.ts
import { createClient } from '@/lib/supabase/server';
import { LogEntry, LogLevel } from '@/types/logs';

interface FetchRecentErrorsOptions {
  level?: LogLevel;
  limit?: number;
}

export async function fetchRecentErrors({ 
  level = 'error', 
  limit = 10 
}: FetchRecentErrorsOptions): Promise<LogEntry[]> {
  const supabase = createClient();
  
  try {
    const { data, error } = await supabase
      .from('logs')
      .select('*')
      .or(`level.eq.${level},level.eq.critical`)
      .order('timestamp', { ascending: false })
      .limit(limit);

    if (error) throw error;

    return data as LogEntry[];
  } catch (error) {
    console.error('Error fetching recent errors:', error);
    return [];
  }
}