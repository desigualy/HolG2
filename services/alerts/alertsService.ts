// services/alerts/alertsService.ts
import { createClient } from '@/lib/supabase/server';
import { Alert } from '@/types/alerts';

export async function fetchAlerts(): Promise<Alert[]> {
  const supabase = createClient();
  
  try {
    const { data, error } = await supabase
      .from('travel_alerts')
      .select('*')
      .order('issued_at', { ascending: false });

    if (error) throw error;

    // Add unread status to all alerts initially
    return data.map(alert => ({
      ...alert,
      unread: true
    })) as Alert[];
  } catch (error) {
    console.error('Error fetching alerts:', error);
    return [];
  }
}