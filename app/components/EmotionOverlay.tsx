import React from 'react';

export interface EmotionOverlayProps {
  label: string;
  detail?: string;
}

const EmotionOverlay: React.FC<EmotionOverlayProps> = ({ label, detail }) => {
  return (
    <div className="rounded-lg border border-emerald-600 bg-black/70 px-3 py-2 text-xs text-emerald-100 space-y-0.5">
      <p className="font-semibold">{label}</p>
      {detail && <p className="text-emerald-100/80">{detail}</p>}
    </div>
  );
};

export default EmotionOverlay;
