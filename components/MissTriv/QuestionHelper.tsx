
import React from 'react';

export interface QuestionHelperProps {
  prompt: string;
  examples?: string[];
}

export const QuestionHelper: React.FC<QuestionHelperProps> = ({
  prompt,
  examples,
}) => {
  return (
    <section className="rounded-xl border border-zinc-800 bg-zinc-950 p-3 space-y-2 text-xs">
      <p className="text-zinc-200">{prompt}</p>
      {examples && examples.length > 0 && (
        <ul className="space-y-1 text-zinc-400">
          {examples.map((ex, index) => (
            <li key={index} className="flex gap-2">
              <span className="mt-[2px] text-[10px] text-zinc-500">•</span>
              <span>{ex}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};

export default QuestionHelper;
