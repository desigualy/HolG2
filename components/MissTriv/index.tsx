import React from 'react';

export interface MissTrivProps {
  hint?: string;
}

const MissTriv: React.FC<MissTrivProps> = ({ hint }) => {
  return (
    <section className="space-y-1 rounded-xl border border-zinc-700 bg-black/70 p-3 text-xs text-zinc-100">
      <p className="text-sm font-semibold">Miss Triv</p>
      <p className="text-zinc-300">
        Light-touch hints when you are not sure what to try next.
      </p>
      {hint && <p className="text-[11px] text-zinc-400">Hint: {hint}</p>}
    </section>
  );
};

export default MissTriv;
