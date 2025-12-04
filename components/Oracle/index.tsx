import React from 'react';
import OracleVisualizer from './OracleVisualizer';
import FutureEcho from './FutureEcho';
import OracleResonanceGate from './OracleResonanceGate';

export interface OraclePanelProps {
  message: string;
  confidence?: number;
  gateOpen: boolean;
  onToggleGate?: (next: boolean) => void;
}

const OraclePanel: React.FC<OraclePanelProps> = ({
  message,
  confidence,
  gateOpen,
  onToggleGate,
}) => {
  return (
    <section className="space-y-3 rounded-xl border border-violet-700 bg-black/80 p-4 text-xs text-violet-50">
      <OracleResonanceGate open={gateOpen} onToggle={onToggleGate} />
      <OracleVisualizer insight={message} />
      <FutureEcho message={message} confidence={confidence} />
    </section>
  );
};

export default OraclePanel;
