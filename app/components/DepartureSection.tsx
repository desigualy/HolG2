import React from 'react';

export interface DepartureSectionProps {
  from: string;
  time: string;
}

const DepartureSection: React.FC<DepartureSectionProps> = ({ from, time }) => {
  return (
    <div className="text-xs space-y-0.5">
      <p className="text-zinc-500 uppercase tracking-wide text-[10px]">
        Departure
      </p>
      <p className="text-zinc-100">{from}</p>
      <p className="text-zinc-400">{time}</p>
    </div>
  );
};

export default DepartureSection;
