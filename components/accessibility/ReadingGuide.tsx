import React from 'react';

export interface ReadingGuideProps {
  children: React.ReactNode;
}

const ReadingGuide: React.FC<ReadingGuideProps> = ({ children }) => {
  return (
    <div className="relative rounded-xl border border-zinc-700 bg-black/80 p-3">
      <div className="pointer-events-none absolute inset-x-0 top-1/2 h-6 -translate-y-1/2 bg-emerald-500/10" />
      <div className="relative text-xs text-zinc-100">{children}</div>
    </div>
  );
};

export default ReadingGuide;
