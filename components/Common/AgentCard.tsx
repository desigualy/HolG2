
import React from 'react';
import AgentBadge from './AgentBadge';

export interface AgentInfo {
  id: string;
  name: string;
  status: 'online' | 'offline' | 'busy';
  role?: string;
}

export interface AgentCardProps {
  agent: AgentInfo;
}

const AgentCard: React.FC<AgentCardProps> = ({ agent }) => {
  return (
    <article className="rounded-xl border border-zinc-800 bg-zinc-950 p-4 text-xs space-y-1">
      <AgentBadge id={agent.id} status={agent.status} />
      <p className="text-zinc-100">{agent.name}</p>
      {agent.role && <p className="text-zinc-500">{agent.role}</p>}
    </article>
  );
};

export default AgentCard;
