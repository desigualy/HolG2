import React from 'react';

export interface DestinationSectionProps {
  to: string;
  time: string;
}

const DestinationSection: React.FC<DestinationSectionProps> = ({ to, time }) => {
  return (
    <div className="text-xs space-y-0.5">
      <p className="text-zinc-500 uppercase tracking-wide text-[10px]">
        Destination
      </p>
      <p className="text-zinc-100">{to}</p>
      <p className="text-zinc-400">{time}</p>
    </div>
  );
};

export default DestinationSection;
