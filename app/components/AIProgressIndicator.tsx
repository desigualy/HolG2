import React from 'react';

export interface AIProgressIndicatorProps {
  percent: number; // 0–100
}

const AIProgressIndicator: React.FC<AIProgressIndicatorProps> = ({ percent }) => {
  const v = Math.max(0, Math.min(100, percent));
  return (
    <div className="space-y-1 text-xs">
      <div className="flex items-center justify-between text-zinc-400">
        <span>AI assistance</span>
        <span>{v.toFixed(0)}%</span>
      </div>
      <div className="h-1.5 w-full rounded-full bg-zinc-900 overflow-hidden">
        <div
          className="h-full bg-emerald-400 transition-[width] duration-300"
          style={{ width: `${v}%` }}
        />
      </div>
    </div>
  );
};

export default AIProgressIndicator;
