import React from 'react';

export interface PlatformInstructionsProps {
  platform: 'ios' | 'android' | 'desktop';
  steps: string[];
}

const PlatformInstructions: React.FC<PlatformInstructionsProps> = ({
  platform,
  steps,
}) => {
  return (
    <section className="space-y-1 text-xs text-zinc-100">
      <p className="text-[11px] font-semibold text-zinc-300">
        Install on {platform.toUpperCase()}
      </p>
      <ol className="list-decimal space-y-1 pl-4">
        {steps.map((step, idx) => (
          <li key={idx}>{step}</li>
        ))}
      </ol>
    </section>
  );
};

export default PlatformInstructions;
