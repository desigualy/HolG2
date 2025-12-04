// services/alerts/publicAlertsService.ts
import { createClient } from '@/lib/supabase/server';

// Local structural type – decoupled from broken '@/types/alerts'
export interface PublicAlert {
  id: string | number;
  title: string;
  description: string;
  severity: 'info' | 'warning' | 'critical' | string;
  issued_at: string;   // ISO timestamp
  expires_at?: string; // ISO timestamp
  region?: string;
  source?: string;
  link?: string;
  [key: string]: unknown;
}

export async function fetchPublicAlerts(): Promise<PublicAlert[]> {
  const supabase = createClient();

  try {
    const { data, error } = await supabase
      .from('public_travel_alerts')
      .select('*')
      .order('issued_at', { ascending: false });

    if (error) throw error;

    return (data ?? []) as PublicAlert[];
  } catch (error) {
    console.error('Error fetching public alerts:', error);
    return [];
  }
}
