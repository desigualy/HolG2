import React from 'react';

export interface EmotionalWrapperProps {
  children: React.ReactNode;
  tone?: 'calm' | 'alert' | 'celebrate';
}

const toneClasses: Record<string, string> = {
  calm: 'border-emerald-700/60 bg-emerald-950/40',
  alert: 'border-red-700/70 bg-red-950/40',
  celebrate: 'border-amber-600/70 bg-amber-950/40',
};

const EmotionalWrapper: React.FC<EmotionalWrapperProps> = ({
  children,
  tone = 'calm',
}) => {
  const classes = toneClasses[tone] ?? toneClasses.calm;
  return (
    <div className={`rounded-xl border px-3 py-2 text-xs ${classes}`}>
      {children}
    </div>
  );
};

export default EmotionalWrapper;
