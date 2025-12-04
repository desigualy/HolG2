import React from 'react';

export interface DogsBodIPanelProps {
  status?: string;
}

const DogsBodIPanel: React.FC<DogsBodIPanelProps> = ({ status }) => {
  return (
    <section className="space-y-1 rounded-xl border border-sky-700 bg-black/70 p-3 text-xs text-sky-50">
      <p className="text-sm font-semibold">DogsBod-i</p>
      <p className="text-sky-100/90">
        Pragmatic diagnostics and fix suggestions for the current flow.
      </p>
      {status && (
        <p className="text-[11px] text-sky-300/90">Status: {status}</p>
      )}
    </section>
  );
};

export default DogsBodIPanel;
