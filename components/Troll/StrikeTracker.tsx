import React from 'react';

export interface StrikeTrackerProps {
  strikes: number;
}

const StrikeTracker: React.FC<StrikeTrackerProps> = ({ strikes }) => {
  const clamped = Math.max(0, Math.min(3, strikes));
  return (
    <div className="flex items-center gap-1 text-[11px] text-red-200">
      {[0, 1, 2].map((idx) => (
        <span
          key={idx}
          className={`h-2 w-2 rounded-full ${
            idx < clamped ? 'bg-red-500' : 'bg-red-900 border border-red-700'
          }`}
        />
      ))}
      <span>{clamped}/3 strikes</span>
    </div>
  );
};

export default StrikeTracker;
