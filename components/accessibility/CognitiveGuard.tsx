import React from 'react';

export interface CognitiveGuardProps {
  intensity: 'light' | 'medium' | 'heavy';
}

const labels: Record<CognitiveGuardProps['intensity'], string> = {
  light: 'Light load',
  medium: 'Moderate load',
  heavy: 'Heavy load',
};

const CognitiveGuard: React.FC<CognitiveGuardProps> = ({ intensity }) => {
  return (
    <p className="inline-flex rounded-full border border-sky-600 bg-sky-950/60 px-3 py-1 text-[11px] text-sky-100">
      Cognitive guard: {labels[intensity]}
    </p>
  );
};

export default CognitiveGuard;
