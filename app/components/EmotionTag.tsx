import React from 'react';

export interface EmotionTagProps {
  label: string;
}

const EmotionTag: React.FC<EmotionTagProps> = ({ label }) => {
  return (
    <span className="inline-flex items-center rounded-full bg-emerald-900/60 border border-emerald-600 px-2 py-0.5 text-[11px] text-emerald-100">
      {label}
    </span>
  );
};

export default EmotionTag;
