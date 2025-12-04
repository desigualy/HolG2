import React from 'react';

export interface SensoryRendererProps {
  primaryTone: string;
  secondaryTone?: string;
}

const SensoryRenderer: React.FC<SensoryRendererProps> = ({
  primaryTone,
  secondaryTone,
}) => {
  return (
    <div className="rounded-lg border border-emerald-700 bg-black/70 p-3 text-xs text-emerald-100 space-y-1">
      <p className="text-[11px] font-semibold text-emerald-200">
        Sensory emphasis
      </p>
      <p>Primary: {primaryTone}</p>
      {secondaryTone && <p>Secondary: {secondaryTone}</p>}
    </div>
  );
};

export default SensoryRenderer;
