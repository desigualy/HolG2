
import React from 'react';
import AgentBadge from '@/components/Common/AgentBadge';

export interface MsTravElleAgentPanelProps {
  agentId: import('@/agents/AgentProfile').AgentId;
  summary: string;
  contextTags?: string[];
}

export const AgentPanel: React.FC<MsTravElleAgentPanelProps> = ({
  agentId,
  summary,
  contextTags,
}) => {
  return (
    <section className="rounded-xl border border-zinc-800 bg-zinc-950 p-4 space-y-2">
      <div className="flex items-center justify-between gap-2">
        <AgentBadge id={agentId} status="online" />
      </div>
      <p className="text-xs text-zinc-300 whitespace-pre-wrap">{summary}</p>
      {contextTags && contextTags.length > 0 && (
        <div className="flex flex-wrap gap-1 text-[11px] text-zinc-400">
          {contextTags.map((tag) => (
            <span
              key={tag}
              className="px-2 py-0.5 rounded-full bg-zinc-900 border border-zinc-700"
            >
              {tag}
            </span>
          ))}
        </div>
      )}
    </section>
  );
};

export default AgentPanel;
