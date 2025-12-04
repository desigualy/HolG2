import React from 'react';

export interface ComebackDisplayProps {
  text: string;
}

const ComebackDisplay: React.FC<ComebackDisplayProps> = ({ text }) => {
  return (
    <p className="rounded-lg border border-red-700 bg-black/70 px-3 py-2 text-xs text-red-100">
      {text}
    </p>
  );
};

export default ComebackDisplay;
