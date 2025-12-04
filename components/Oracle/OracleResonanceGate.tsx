import React from 'react';

export interface OracleResonanceGateProps {
  open: boolean;
  onToggle?: (next: boolean) => void;
}

const OracleResonanceGate: React.FC<OracleResonanceGateProps> = ({
  open,
  onToggle,
}) => {
  return (
    <button
      type="button"
      onClick={() => onToggle?.(!open)}
      className={`rounded-md border px-2 py-1 text-[11px] ${
        open
          ? 'border-violet-500 bg-violet-900/40 text-violet-100'
          : 'border-zinc-700 bg-zinc-900 text-zinc-300'
      }`}
    >
      Resonance gate: {open ? 'Open' : 'Closed'}
    </button>
  );
};

export default OracleResonanceGate;
