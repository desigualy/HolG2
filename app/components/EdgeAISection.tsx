import React from 'react';

export interface EdgeAISectionProps {
  title: string;
  description: string;
}

const EdgeAISection: React.FC<EdgeAISectionProps> = ({ title, description }) => {
  return (
    <section className="rounded-xl border border-emerald-700 bg-black/70 p-4 text-xs space-y-1">
      <h2 className="text-sm font-semibold text-emerald-200">{title}</h2>
      <p className="text-emerald-100/80">{description}</p>
    </section>
  );
};

export default EdgeAISection;
