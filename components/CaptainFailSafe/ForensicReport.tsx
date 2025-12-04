import React from 'react';

export interface ForensicReportProps {
  issueId?: string;
}

const ForensicReport: React.FC<ForensicReportProps> = ({ issueId }) => {
  return (
    <section className="space-y-1 rounded-lg border border-amber-700/70 bg-black/60 p-3 text-xs">
      <p className="text-[11px] font-semibold text-amber-200">
        Forensic snapshot
      </p>
      <p className="text-amber-100/80">
        Captures context around the failure so it can be replayed and audited
        later without exposing sensitive data.
      </p>
      {issueId && (
        <p className="text-[11px] text-amber-300/80">Reference: {issueId}</p>
      )}
    </section>
  );
};

export default ForensicReport;
