import React from 'react';

export interface FailsafePanelProps {
  issueId?: string;
}

const FailsafePanel: React.FC<FailsafePanelProps> = ({ issueId }) => {
  return (
    <header className="flex flex-wrap items-center justify-between gap-2 text-xs">
      <div>
        <p className="text-sm font-semibold text-amber-100">Captain F@il-Safe</p>
        <p className="text-amber-200/80">
          Coordinating rollback and recovery for this incident.
        </p>
      </div>
      {issueId && (
        <p className="font-mono text-[11px] text-amber-300/80">
          Issue: {issueId}
        </p>
      )}
    </header>
  );
};

export default FailsafePanel;
