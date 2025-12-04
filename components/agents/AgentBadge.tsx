import React from 'react';

export interface AgentBadgeProps {
  name: string;
  role: string;
}

const AgentBadge: React.FC<AgentBadgeProps> = ({ name, role }) => {
  return (
    <div className="inline-flex flex-col rounded-lg border border-zinc-800 bg-zinc-950/80 px-2 py-1 text-[11px] text-zinc-100">
      <span className="font-semibold">{name}</span>
      <span className="text-zinc-400">{role}</span>
    </div>
  );
};

export default AgentBadge;
