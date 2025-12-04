import React from 'react';

export interface TrollAvatarProps {
  label: string;
  mood?: 'neutral' | 'warning' | 'critical';
}

const moodClass: Record<NonNullable<TrollAvatarProps['mood']>, string> = {
  neutral: 'border-zinc-600 bg-zinc-900',
  warning: 'border-amber-600 bg-amber-950/60',
  critical: 'border-red-700 bg-red-950/70',
};

const TrollAvatar: React.FC<TrollAvatarProps> = ({ label, mood = 'neutral' }) => {
  return (
    <div
      className={`inline-flex items-center gap-2 rounded-full border px-2 py-1 text-[11px] text-zinc-100 ${moodClass[mood]}`}
    >
      <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-black text-[10px]">
        👹
      </span>
      <span>{label}</span>
    </div>
  );
};

export default TrollAvatar;
