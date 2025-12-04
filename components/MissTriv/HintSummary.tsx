
import React from 'react';

export interface HintSummaryProps {
  total: number;
  used: number;
}

export const HintSummary: React.FC<HintSummaryProps> = ({ total, used }) => {
  const remaining = Math.max(0, total - used);

  return (
    <div className="inline-flex items-center gap-2 rounded-full border border-zinc-700 bg-zinc-950 px-2 py-1 text-[11px] text-zinc-300">
      <span className="text-sm" aria-hidden>
        💡
      </span>
      <span>
        Hints used {used}/{total} · {remaining} left
      </span>
    </div>
  );
};

export default HintSummary;
