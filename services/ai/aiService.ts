// services/ai/aiService.ts
import { createClient } from '@/lib/supabase/server';
import { AgentProfile } from '@/types/agent';

export async function fetchFeaturedAgents(): Promise<AgentProfile[]> {
  const supabase = createClient();
  
  try {
    const { data, error } = await supabase
      .from('agent_profiles')
      .select('*')
      .order('feature_order', { ascending: true })
      .limit(3);

    if (error) throw error;

    return data as AgentProfile[];
  } catch (error) {
    console.error('Error fetching featured agents:', error);
    return [];
  }
}