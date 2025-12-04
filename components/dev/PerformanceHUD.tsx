import React from 'react';

export interface PerformanceHUDProps {
  fps?: number;
  memoryMb?: number;
}

const PerformanceHUD: React.FC<PerformanceHUDProps> = ({ fps, memoryMb }) => {
  return (
    <div className="inline-flex flex-col rounded-lg border border-sky-700 bg-black/80 px-3 py-2 text-[11px] text-sky-100">
      <span>Perf HUD</span>
      {fps != null && <span>FPS: {fps.toFixed(0)}</span>}
      {memoryMb != null && <span>Mem: {memoryMb.toFixed(1)} MB</span>}
    </div>
  );
};

export default PerformanceHUD;
