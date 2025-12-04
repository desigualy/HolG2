
import React from 'react';

export interface OracleToneIndicatorProps {
  tone: string;
}

export const OracleToneIndicator: React.FC<OracleToneIndicatorProps> = ({
  tone,
}) => {
  return (
    <div className="inline-flex items-center gap-2 rounded-full border border-zinc-700 bg-zinc-950 px-2 py-1 text-[11px] text-zinc-300">
      <span className="text-sm" aria-hidden>
        🔮
      </span>
      <span className="uppercase tracking-wide">Tone</span>
      <span className="text-zinc-100">{tone}</span>
    </div>
  );
};

export default OracleToneIndicator;
