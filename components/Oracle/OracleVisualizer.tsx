import React from 'react';

export interface OracleVisualizerProps {
  insight: string;
}

const OracleVisualizer: React.FC<OracleVisualizerProps> = ({ insight }) => {
  return (
    <section className="rounded-xl border border-violet-700 bg-black/70 p-3 text-xs text-violet-50">
      <p className="text-[11px] font-semibold uppercase tracking-wide text-violet-300">
        Oracle visualiser
      </p>
      <p>{insight}</p>
    </section>
  );
};

export default OracleVisualizer;
