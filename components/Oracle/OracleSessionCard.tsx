
import React from 'react';

export interface OracleSessionSummary {
  id: string;
  question: string;
  createdAt: string;
  tone?: string;
}

export interface OracleSessionCardProps {
  session: OracleSessionSummary;
  onOpen?: (id: string) => void;
}

export const OracleSessionCard: React.FC<OracleSessionCardProps> = ({
  session,
  onOpen,
}) => {
  return (
    <button
      type="button"
      onClick={() => onOpen && onOpen(session.id)}
      className="w-full text-left rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 hover:bg-zinc-900/70 text-xs"
    >
      <div className="flex items-center justify-between gap-2 mb-1">
        <span className="text-[10px] uppercase tracking-wide text-zinc-500">
          {new Date(session.createdAt).toLocaleString()}
        </span>
        {session.tone && (
          <span className="text-[10px] text-zinc-400">{session.tone}</span>
        )}
      </div>
      <p className="text-zinc-200 line-clamp-2">{session.question}</p>
    </button>
  );
};

export default OracleSessionCard;
