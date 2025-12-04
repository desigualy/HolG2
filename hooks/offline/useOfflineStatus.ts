// hooks/offline/useOfflineStatus.ts
//
// Tracks connection status (online/offline), latency,
// and whether the network is “unstable”.
//
// Used by checkout, search, CARTA, and voice-first flows
// to avoid costly retries when the connection is inconsistent.

'use client';

import * as React from 'react';

export interface OfflineStatus {
  online: boolean;
  unstable: boolean;
  latencyMs: number | null;
}

export const useOfflineStatus = (): OfflineStatus => {
  const [online, setOnline] = React.useState<boolean>(
    typeof navigator !== 'undefined' ? navigator.onLine : true,
  );

  const [latencyMs, setLatencyMs] = React.useState<number | null>(null);
  const [unstable, setUnstable] = React.useState<boolean>(false);

  // Track online/offline browser events
  React.useEffect(() => {
    const handleOnline = () => setOnline(true);
    const handleOffline = () => setOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Ping latency tracker
  React.useEffect(() => {
    let cancelled = false;

    const checkLatency = async () => {
      if (!online) {
        setLatencyMs(null);
        setUnstable(false);
        return;
      }

      try {
        const start = performance.now();
        await fetch('/api/ping', { cache: 'no-store' });
        const end = performance.now();
        const ms = end - start;

        if (!cancelled) {
          setLatencyMs(ms);
          setUnstable(ms > 500); // anything above 0.5s is considered unstable
        }
      } catch {
        if (!cancelled) {
          setLatencyMs(null);
          setUnstable(true);
        }
      }
    };

    // run every 10 seconds
    const timer = setInterval(checkLatency, 10000);
    checkLatency();

    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [online]);

  return { online, unstable, latencyMs };
};

export default useOfflineStatus;
