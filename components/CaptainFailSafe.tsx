import React from 'react';
import FailsafePanel from './CaptainFailSafe/FailsafePanel';
import ForensicReport from './CaptainFailSafe/ForensicReport';
import RecoveryConsole from './CaptainFailSafe/RecoveryConsole';
import RollbackProgress from './CaptainFailSafe/RollbackProgress';

export interface CaptainFailSafeProps {
  issueId?: string;
}

const CaptainFailSafe: React.FC<CaptainFailSafeProps> = ({ issueId }) => {
  return (
    <section className="space-y-4 rounded-xl border border-amber-700 bg-black/70 p-4 text-xs text-amber-50">
      <FailsafePanel issueId={issueId} />
      <div className="grid gap-3 md:grid-cols-2">
        <ForensicReport issueId={issueId} />
        <RecoveryConsole issueId={issueId} />
      </div>
      <RollbackProgress issueId={issueId} />
    </section>
  );
};

export default CaptainFailSafe;
