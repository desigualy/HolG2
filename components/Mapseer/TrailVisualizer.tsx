import React from 'react';

export interface TrailVisualizerProps {
  steps: string[];
}

const TrailVisualizer: React.FC<TrailVisualizerProps> = ({ steps }) => {
  if (!steps.length) return null;
  return (
    <ol className="space-y-1 text-xs text-zinc-100">
      {steps.map((step, idx) => (
        <li key={idx} className="flex items-start gap-2">
          <span className="mt-0.5 h-3 w-3 rounded-full border border-sky-500" />
          <span>{step}</span>
        </li>
      ))}
    </ol>
  );
};

export default TrailVisualizer;
