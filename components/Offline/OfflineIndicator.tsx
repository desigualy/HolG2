'use client';

import React, { useContext } from 'react';
import { WifiOff as WifiOffIcon } from 'lucide-react';
import { OfflineContext } from '@/context/OfflineContext';

/**
 * Tiny banner that appears when the app is offline.
 * Uses OfflineContext so you can swap the implementation later
 * (Service Worker, navigator.onLine, etc).
 */
const OfflineIndicator: React.FC = () => {
  const ctx = useContext(OfflineContext);

  // Be defensive in case context isn’t wired yet
  if (!ctx || !ctx.isOffline) {
    return null;
  }

  const { isOffline, connectionStatus } = ctx;

  if (!isOffline) return null;

  const message =
    connectionStatus === 'checking'
      ? 'Checking connection…'
      : connectionStatus === 'degraded'
        ? 'Connection is unstable'
        : 'You are currently offline';

  return (
    <div className="offline-indicator fixed bottom-4 left-1/2 z-40 -translate-x-1/2 rounded-full border border-white/15 bg-black/70 px-3 py-2 shadow-lg backdrop-blur">
      <div className="flex items-center gap-2 text-xs text-white">
        <span className="offline-icon inline-flex h-5 w-5 items-center justify-center rounded-full bg-red-500/20 text-red-300">
          <WifiOffIcon size={14} />
        </span>
        <span className="offline-message">{message}</span>
      </div>
    </div>
  );
};

export default OfflineIndicator;
