import React from 'react';

export interface BridgeAnimationProps {
  active: boolean;
}

const BridgeAnimation: React.FC<BridgeAnimationProps> = ({ active }) => {
  return (
    <div
      className={`h-1 w-full overflow-hidden rounded-full bg-zinc-900 ${
        active ? 'border border-red-700' : 'border border-zinc-700'
      }`}
    >
      <div
        className={`h-full w-1/3 ${
          active ? 'animate-pulse bg-red-500' : 'bg-zinc-600'
        }`}
      />
    </div>
  );
};

export default BridgeAnimation;
