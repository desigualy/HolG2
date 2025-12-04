import React from 'react';

export interface FutureEchoProps {
  message: string;
  confidence?: number; // 0-1
}

const FutureEcho: React.FC<FutureEchoProps> = ({ message, confidence }) => {
  const pct =
    confidence == null ? null : Math.round(Math.max(0, Math.min(1, confidence)) * 100);
  return (
    <section className="space-y-1 rounded-xl border border-violet-700 bg-black/70 p-3 text-xs text-violet-50">
      <p className="text-[11px] font-semibold uppercase tracking-wide text-violet-300">
        Future echo
      </p>
      <p>{message}</p>
      {pct != null && (
        <p className="text-[11px] text-violet-300/90">Confidence: {pct}%</p>
      )}
    </section>
  );
};

export default FutureEcho;
