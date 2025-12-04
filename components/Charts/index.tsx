import React from 'react';

export interface ChartsPlaceholderProps {
  label?: string;
}

const ChartsPlaceholder: React.FC<ChartsPlaceholderProps> = ({ label }) => {
  return (
    <div className="flex h-32 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-950 text-xs text-zinc-400">
      {label || 'Charts surface'}
    </div>
  );
};

export default ChartsPlaceholder;
