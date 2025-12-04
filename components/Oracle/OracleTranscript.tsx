
import React from 'react';

export interface OracleTranscriptTurn {
  id: string;
  role: 'user' | 'oracle';
  content: string;
}

export interface OracleTranscriptProps {
  turns: OracleTranscriptTurn[];
}

export const OracleTranscript: React.FC<OracleTranscriptProps> = ({
  turns,
}) => {
  return (
    <section className="rounded-xl border border-zinc-800 bg-zinc-950 p-4 space-y-2 text-sm">
      {turns.map((turn) => (
        <div key={turn.id} className="space-y-1">
          <p className="text-[11px] uppercase tracking-wide text-zinc-500">
            {turn.role === 'user' ? 'You' : 'Oracle'}
          </p>
          <p
            className={
              turn.role === 'user'
                ? 'text-zinc-200'
                : 'text-emerald-100 whitespace-pre-wrap'
            }
          >
            {turn.content}
          </p>
        </div>
      ))}
      {turns.length === 0 && (
        <p className="text-xs text-zinc-500">
          No transcript yet – ask a question to start a session.
        </p>
      )}
    </section>
  );
};

export default OracleTranscript;
