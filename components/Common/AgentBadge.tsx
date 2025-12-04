
import React from 'react';

export interface AgentBadgeProps {
  id: string;
  status?: 'online' | 'offline' | 'busy';
}

const colors = {
  online: 'bg-emerald-500',
  offline: 'bg-zinc-600',
  busy: 'bg-amber-400',
};

const AgentBadge: React.FC<AgentBadgeProps> = ({ id, status = 'offline' }) => {
  return (
    <div className="inline-flex items-center gap-2 text-xs">
      <span className={`h-2 w-2 rounded-full ${colors[status]}`} />
      <span className="text-zinc-300">{id}</span>
    </div>
  );
};

export default AgentBadge;
