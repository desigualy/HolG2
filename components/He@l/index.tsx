import React from 'react';

export interface HealPanelProps {
  score?: number; // 0-100
}

const HealPanel: React.FC<HealPanelProps> = ({ score }) => {
  const value = score == null ? null : Math.max(0, Math.min(100, score));
  return (
    <section className="space-y-2 rounded-xl border border-emerald-700 bg-black/70 p-3 text-xs text-emerald-50">
      <p className="text-sm font-semibold">He@l</p>
      <p className="text-emerald-100/90">
        Tracks emotional risk and recovery suggestions around this journey.
      </p>
      {value != null && (
        <p className="text-[11px] text-emerald-300/90">
          Wellbeing score: {value.toFixed(0)} / 100
        </p>
      )}
    </section>
  );
};

export default HealPanel;
