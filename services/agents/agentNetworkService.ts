// services/agents/agentNetworkService.ts
import { createClient } from '@/lib/supabase/server';
import { AgentProfile } from '@/types/agent';

export async function fetchAgentNetworkData(): Promise<AgentProfile[]> {
  const supabase = createClient();
  
  try {
    const { data, error } = await supabase
      .from('agent_profiles')
      .select('*')
      .order('category_order', { ascending: true })
      .order('agent_order', { ascending: true });

    if (error) throw error;

    return data as AgentProfile[];
  } catch (error) {
    console.error('Error fetching agent network data:', error);
    return [];
  }
}