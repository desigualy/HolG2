// app/Quantum/page.tsx

import type { Metadata } from 'next';
import CalmSection from '@/components/ui/CalmSection';
import GentleTitle from '@/components/ui/GentleTitle';
import HealMonitor from '@/components/He@l/HealMonitor';

export const metadata: Metadata = {
  title: 'Quantum · Heal Monitor',
  description:
    'Live emotional vitals and cognitive load overview inside the Quantum Heal space.',
};

export const runtime = 'edge';

export interface QuantumPageProps {
  params?: Record<string, string | string[] | undefined>;
  searchParams?: Record<string, string | string[] | undefined>;
}

export default function QuantumPage(_props: QuantumPageProps) {
  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <GentleTitle className="mb-4">Quantum Heal Monitor</GentleTitle>

      <CalmSection title="Live Emotional Vitals">
        <p className="mb-4 text-sm text-muted-foreground">
          This panel shows the fused emotional “vitals” for the current
          Quantum session – resonance, coherence, trust, stress and
          safety envelope. Values here should always be treated as
          guidance, not diagnosis.
        </p>

        <div className="mt-4">
          {/* No props required; HealMonitor will fall back to its internal baseline */}
          <HealMonitor />
        </div>
      </CalmSection>
    </div>
  );
}
