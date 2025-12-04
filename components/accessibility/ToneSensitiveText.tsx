import React from 'react';

export interface ToneSensitiveTextProps {
  text: string;
  tone: 'neutral' | 'gentle' | 'direct';
}

const toneClass: Record<ToneSensitiveTextProps['tone'], string> = {
  neutral: 'text-zinc-100',
  gentle: 'text-emerald-100',
  direct: 'text-amber-100',
};

const ToneSensitiveText: React.FC<ToneSensitiveTextProps> = ({ text, tone }) => {
  return <p className={`text-xs ${toneClass[tone]}`}>{text}</p>;
};

export default ToneSensitiveText;
