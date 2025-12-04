
import React from 'react';
import AgentCard from '@/components/Common/AgentCard';

export interface AgentSummary {
  id: string;
  name: string;
  status: 'online' | 'offline' | 'busy';
  role?: string;
}

export interface AgentGridProps {
  agents: AgentSummary[];
}

const AgentGrid: React.FC<AgentGridProps> = ({ agents }) => {
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {agents.map(a=>(
        <AgentCard key={a.id} agent={a}/>
      ))}
      {agents.length===0 && (
        <p className="text-xs text-zinc-500">No agents active.</p>
      )}
    </div>
  );
};
export default AgentGrid;
