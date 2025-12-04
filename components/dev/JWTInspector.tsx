import React from 'react';

export interface JWTInspectorProps {
  token: string | null;
}

const JWTInspector: React.FC<JWTInspectorProps> = ({ token }) => {
  if (!token) {
    return (
      <p className="text-xs text-zinc-400">
        No JWT provided for inspection.
      </p>
    );
  }

  return (
    <section className="space-y-1 rounded-xl border border-zinc-800 bg-black/80 p-3 text-xs text-zinc-100">
      <p className="text-[11px] font-semibold text-zinc-300">JWT inspector</p>
      <p className="break-all text-[11px] text-zinc-300">{token}</p>
    </section>
  );
};

export default JWTInspector;
