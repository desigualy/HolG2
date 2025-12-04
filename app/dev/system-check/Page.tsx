// app/dev/system-check/page.tsx
'use client';

import { useEffect, useState } from 'react';

type HealthResponse = {
  ok: boolean;
  supabaseUrl?: string;
  pingError?: string | null;
  sampleRow?: any;
  stage?: string;
  error?: string;
};

export default function SystemCheckPage() {
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const run = async () => {
      try {
        const res = await fetch('/api/dev/supabase-health');
        const json = (await res.json()) as HealthResponse;
        setHealth(json);
      } catch (err: any) {
        setHealth({
          ok: false,
          stage: 'fetch',
          error: err?.message ?? String(err),
        });
      } finally {
        setLoading(false);
      }
    };

    run();
  }, []);

  if (loading) return <div style={{ padding: 16 }}>Checking system…</div>;

  if (!health) return <div style={{ padding: 16 }}>No response from health endpoint.</div>;

  if (!health.ok) {
    return (
      <div style={{ padding: 16 }}>
        <h1>System Check – FAILED</h1>
        <pre>{JSON.stringify(health, null, 2)}</pre>
      </div>
    );
  }

  return (
    <div style={{ padding: 16 }}>
      <h1>System Check – OK</h1>
      <p>
        <strong>Supabase URL:</strong> {health.supabaseUrl}
      </p>
      {health.pingError && (
        <p>
          <strong>Ping warning:</strong> {health.pingError}
        </p>
      )}
      <h2>Sample agent_sessions row</h2>
      <pre style={{ maxWidth: '100%', overflowX: 'auto' }}>
        {JSON.stringify(health.sampleRow ?? null, null, 2)}
      </pre>
    </div>
  );
}
