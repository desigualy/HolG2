import React from 'react';

export interface AgentStatusItem {
  name: string;
  status: 'idle' | 'thinking' | 'active';
}

export interface AgentStatusGridProps {
  items: AgentStatusItem[];
}

const AgentStatusGrid: React.FC<AgentStatusGridProps> = ({ items }) => {
  if (!items.length) return null;

  return (
    <div className="grid grid-cols-2 gap-2 text-xs text-zinc-100">
      {items.map((item) => (
        <div
          key={item.name}
          className="flex items-center justify-between rounded-lg border border-zinc-800 bg-zinc-950/80 px-2 py-1"
        >
          <span>{item.name}</span>
          <span className="text-[11px] text-zinc-400">{item.status}</span>
        </div>
      ))}
    </div>
  );
};

export default AgentStatusGrid;
