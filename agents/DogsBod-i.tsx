// agents/DogsBod-i.tsx
'use client';

import { useEffect, useState } from 'react';
import { runDiagnostics } from '@/services/DogsBod-i';
import { useVoiceContext } from '@/components/Context/VoiceContext';
import ResonanceIndicator from '@/components/ui/ResonanceIndicator';
import CalmSection from '@/components/ui/CalmSection';

export default function DogsBod() {
  const [status, setStatus] = useState<'ok' | 'warning' | 'error'>('ok');
  const [details, setDetails] = useState<Record<string, any>>({});
  const { voiceAvailable } = useVoiceContext();

  useEffect(() => {
    async function check() {
      const diag = await runDiagnostics();
      setStatus(diag.status);
      setDetails(diag);
    }
    check();
  }, []);

  return (
    <CalmSection className="p-4 border rounded-xl bg-orange-50/40 shadow-sm">
      <div className="font-semibold text-orange-900">DogsBod-i System Watch</div>

      <ResonanceIndicator state={status === 'ok' ? 'steady' : status === 'warning' ? 'uncertain' : 'hesitant'} />

      <div className="text-xs mt-4 text-neutral-700 space-y-1">
        <div>Voice engine: {voiceAvailable ? 'Available' : 'Unavailable'}</div>
        <div>Latency: {details.latency ?? '—'} ms</div>
        <div>Errors: {details.errors ?? 0}</div>
        <div>Agent Load: {details.agentLoad ?? '—'}</div>
      </div>

      {status === 'warning' && (
        <p className="mt-3 text-yellow-700 text-sm">
          Some parts of the system are under strain, but everything is still stable.
        </p>
      )}

      {status === 'error' && (
        <p className="mt-3 text-red-700 text-sm">
          I’m catching faults quicker than Captain F@il-Safe can blink. You may experience brief disruption.
        </p>
      )}
    </CalmSection>
  );
}
