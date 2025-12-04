import React from 'react';

export interface PatternVisualizerProps {
  tokens: string[];
}

const PatternVisualizer: React.FC<PatternVisualizerProps> = ({ tokens }) => {
  if (!tokens.length) return null;

  return (
    <div className="flex flex-wrap gap-1 text-[11px] text-violet-100">
      {tokens.map((token, idx) => (
        <span
          key={`${token}-${idx}`}
          className="rounded-full border border-violet-700/80 bg-violet-900/40 px-2 py-0.5"
        >
          {token}
        </span>
      ))}
    </div>
  );
};

export default PatternVisualizer;
