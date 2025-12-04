
import React from 'react';

export interface OracleAnswerCardProps {
  question: string;
  answer: string;
  tone?: string;
  createdAt: string;
}

export const OracleAnswerCard: React.FC<OracleAnswerCardProps> = ({
  question,
  answer,
  tone,
  createdAt,
}) => {
  return (
    <article className="rounded-xl border border-zinc-800 bg-zinc-950 p-4 space-y-2">
      <header className="text-xs text-zinc-400 flex items-center justify-between gap-2">
        <span className="uppercase tracking-wide">Oracle session</span>
        <span>{new Date(createdAt).toLocaleString()}</span>
      </header>
      <p className="text-xs text-zinc-300">
        <span className="font-semibold text-zinc-100">You: </span>
        {question}
      </p>
      <div className="text-sm text-emerald-100 whitespace-pre-wrap">
        {answer}
      </div>
      {tone && (
        <p className="text-[11px] text-zinc-500">
          Tone: <span className="text-zinc-300">{tone}</span>
        </p>
      )}
    </article>
  );
};

export default OracleAnswerCard;
