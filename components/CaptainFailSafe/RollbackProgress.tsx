import React from 'react';

export interface RollbackProgressProps {
  issueId?: string;
  percent?: number;
}

const RollbackProgress: React.FC<RollbackProgressProps> = ({
  issueId,
  percent = 0,
}) => {
  const value = Math.max(0, Math.min(100, percent));
  return (
    <section className="space-y-1 text-xs">
      <div className="flex items-center justify-between">
        <p className="text-[11px] font-semibold text-amber-200">
          Rollback progress
        </p>
        <p className="text-[11px] text-amber-300/80">{value.toFixed(0)}%</p>
      </div>
      <div className="h-1.5 w-full rounded-full bg-amber-950/50">
        <div
          className="h-full rounded-full bg-amber-500 transition-[width] duration-300"
          style={{ width: `${value}%` }}
        />
      </div>
      {issueId && (
        <p className="text-[10px] text-amber-400/80">
          Tracking rollback for {issueId}
        </p>
      )}
    </section>
  );
};

export default RollbackProgress;
