import React from 'react';

export interface EmotionOverlayProps {
  label: string;
  description?: string;
}

const EmotionOverlay: React.FC<EmotionOverlayProps> = ({ label, description }) => {
  return (
    <div className="rounded-lg border border-emerald-600 bg-black/70 px-3 py-2 text-xs text-emerald-100 space-y-0.5">
      <p className="font-semibold">{label}</p>
      {description && <p className="text-emerald-100/80">{description}</p>}
    </div>
  );
};

export default EmotionOverlay;
