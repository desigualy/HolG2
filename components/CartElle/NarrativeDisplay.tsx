import React from 'react';

export interface NarrativeDisplayProps {
  narrative: string;
}

const NarrativeDisplay: React.FC<NarrativeDisplayProps> = ({ narrative }) => {
  return (
    <div className="rounded-lg border border-emerald-700/60 bg-black/70 p-3 text-xs text-emerald-50">
      <p className="whitespace-pre-wrap">{narrative}</p>
    </div>
  );
};

export default NarrativeDisplay;
