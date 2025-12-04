// app/AgentNetwork/page.tsx

import { createClient } from '@/lib/supabase/server';
import { Metadata } from 'next';
import AgentNetworkDashboard from '@/components/agents/AgentNetworkDashboard';
import { fetchAgentNetworkData } from '@/services/agents/agentNetworkService';
import { Suspense } from 'react';
import AgentDashboardSkeleton from '@/components/agents/skeletons/AgentDashboardSkeleton';
import ResonanceIndicator from '@/components/ui/ResonanceIndicator';
import { redirect } from 'next/navigation';

// Loosen typing at the boundary – internal types can stay strict
const AgentNetworkDashboardAny: any = AgentNetworkDashboard;

export const metadata: Metadata = {
  title: 'Agent Network | HolidayGo2',
  description: 'Meet the AI companions that power your travel experience',
};

export default async function AgentNetworkPage() {
  // Use Supabase directly instead of getCurrentUserSession helper
  const supabase = createClient();
  const {
    data: { session },
  } = await supabase.auth.getSession();

  // If not logged in, redirect to login with return path
  if (!session) {
    redirect(`/login?returnUrl=${encodeURIComponent('/AgentNetwork')}`);
  }

  const agentData = await fetchAgentNetworkData();

  return (
    <div className="p-4 max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold text-emerald-800">Agent Network</h1>
        {/* ResonanceIndicator doesn’t accept a `level` prop in its TS props – render with defaults */}
        <ResonanceIndicator />
      </div>

      <p className="text-lg text-gray-600 mb-8 max-w-3xl">
        Meet your digital travel companions. Each agent is designed with
        specialized capabilities to make your journey seamless, intuitive, and
        emotionally resonant.
      </p>

      <Suspense fallback={<AgentDashboardSkeleton />}>
        <AgentNetworkDashboardAny agents={agentData} />
      </Suspense>
    </div>
  );
}
