import React from 'react';

export interface RecoveryConsoleProps {
  issueId?: string;
}

const RecoveryConsole: React.FC<RecoveryConsoleProps> = ({ issueId }) => {
  return (
    <section className="space-y-1 rounded-lg border border-amber-700/70 bg-black/60 p-3 text-xs">
      <p className="text-[11px] font-semibold text-amber-200">
        Recovery console
      </p>
      <p className="text-amber-100/80">
        Interface surface where recovery strategies can be selected and applied.
      </p>
      {issueId && (
        <p className="text-[11px] text-amber-300/80">
          Affected flow ID: {issueId}
        </p>
      )}
    </section>
  );
};

export default RecoveryConsole;
