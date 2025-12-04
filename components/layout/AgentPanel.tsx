import React from 'react';

export interface AgentPanelProps {
  title: string;
  children: React.ReactNode;
}

const AgentPanel: React.FC<AgentPanelProps> = ({ title, children }) => {
  return (
    <section className="space-y-2 rounded-xl border border-zinc-800 bg-zinc-950/80 p-3 text-xs text-zinc-100">
      <h2 className="text-sm font-semibold">{title}</h2>
      {children}
    </section>
  );
};

export default AgentPanel;
