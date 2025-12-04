import React from 'react';

export interface QuantumConsoleProps {
  lines: string[];
}

const QuantumConsole: React.FC<QuantumConsoleProps> = ({ lines }) => {
  if (!lines.length) return null;

  return (
    <pre className="max-h-40 overflow-auto rounded-xl border border-violet-700 bg-black/80 p-2 text-[11px] text-violet-100">
      {lines.join('\n')}
    </pre>
  );
};

export default QuantumConsole;
