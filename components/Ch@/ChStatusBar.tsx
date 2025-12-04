
import React from 'react';

export interface ChStatusBarProps {
  status?: string;
}

const ChStatusBar: React.FC<ChStatusBarProps> = ({ status }) => {
  return (
    <div className="px-3 py-2 border-b border-zinc-800 bg-black/60 text-[11px] text-zinc-400 flex items-center gap-2">
      <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
      <span>{status || 'Ready'}</span>
    </div>
  );
};
export default ChStatusBar;
