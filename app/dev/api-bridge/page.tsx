// app/dev/api-bridge/page.tsx
'use client';

import React, { useMemo, useState } from 'react';
import ApiBridgeForm, {
  ApiBridgeRequest,
} from '@/components/dev/ApiBridgeForm';

const createInitialRequest = (): ApiBridgeRequest => ({
  method: 'GET',
  url: '',
  headers: '',
  body: '',
});

/**
 * Dev-only API Bridge page.
 *
 * IMPORTANT: this page does NOT take custom props – it is a plain
 * Next.js App Router page component, and it owns its own local state,
 * then passes that into the ApiBridgeForm.
 */
const ApiBridgeDevPage: React.FC = () => {
  const [request, setRequest] = useState<ApiBridgeRequest>(
    createInitialRequest,
  );

  const handleChange = (
    field: keyof ApiBridgeRequest,
    value: string,
  ) => {
    setRequest((prev: ApiBridgeRequest) => ({
      ...prev,
      [field]: value,
    }));
  };

  // Try to keep the body nicely formatted if it's JSON, otherwise
  // just echo it back as-is.
  const formattedBody: string = useMemo(() => {
    const raw = request.body ?? '';
    if (!raw.trim()) return '';

    try {
      const parsed = JSON.parse(raw);
      return JSON.stringify(parsed, null, 2);
    } catch {
      return raw;
    }
  }, [request.body]);

  return (
    <main className="container mx-auto max-w-5xl px-4 py-8">
      <header className="mb-6">
        <h1 className="text-2xl font-semibold tracking-tight">
          API Bridge Debug
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Low-level request builder for testing internal and external
          APIs from within the HolidayGo2 dev environment.
        </p>
      </header>

      <section className="rounded-xl border bg-background/60 p-4 shadow-sm">
        <ApiBridgeForm
          request={request}
          onChange={handleChange}
          formattedBody={formattedBody}
        />
      </section>
    </main>
  );
};

export default ApiBridgeDevPage;
