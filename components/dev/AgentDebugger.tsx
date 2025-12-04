import React from 'react';

export interface AgentDebuggerProps {
  agentName: string;
  payload: unknown;
}

const AgentDebugger: React.FC<AgentDebuggerProps> = ({ agentName, payload }) => {
  return (
    <section className="space-y-1 rounded-xl border border-zinc-800 bg-black/80 p-3 text-xs text-zinc-100">
      <p className="text-[11px] font-semibold text-zinc-300">
        Agent debugger · {agentName}
      </p>
      <pre className="max-h-40 overflow-auto rounded-md bg-zinc-950/80 p-2 text-[11px] text-zinc-200">
        {JSON.stringify(payload, null, 2)}
      </pre>
    </section>
  );
};

export default AgentDebugger;
