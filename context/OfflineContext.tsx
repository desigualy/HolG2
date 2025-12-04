// context/OfflineContext.tsx
'use client';

import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';

export type ConnectionStatus = 'online' | 'offline' | 'checking' | 'degraded';

export interface OfflineState {
  isOffline: boolean;
  connectionStatus: ConnectionStatus;
}

export const OfflineContext = createContext<OfflineState | null>(null);

interface OfflineProviderProps {
  children: ReactNode;
}

function getInitialState(): OfflineState {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    // On server / during SSR, we don’t know yet
    return {
      isOffline: false,
      connectionStatus: 'checking',
    };
  }

  const online = navigator.onLine;
  return {
    isOffline: !online,
    connectionStatus: online ? 'online' : 'offline',
  };
}

/**
 * OfflineProvider
 *
 * Listens to real browser 'online' / 'offline' events and updates the context.
 * 'degraded' is left as a valid status so other parts of the app can set it
 * explicitly if they have richer network insight (e.g. slow API / high latency).
 */
export const OfflineProvider: React.FC<OfflineProviderProps> = ({ children }) => {
  const [state, setState] = useState<OfflineState>(() => getInitialState());

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handleOnline = () => {
      setState({
        isOffline: false,
        connectionStatus: 'online',
      });
    };

    const handleOffline = () => {
      setState({
        isOffline: true,
        connectionStatus: 'offline',
      });
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Defensive sync in case events fired before mount
    const currentOnline = navigator.onLine;
    setState({
      isOffline: !currentOnline,
      connectionStatus: currentOnline ? 'online' : 'offline',
    });

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return (
    <OfflineContext.Provider value={state}>
      {children}
    </OfflineContext.Provider>
  );
};

/**
 * Convenience hook – safe wrapper around useContext.
 */
export function useOffline(): OfflineState {
  const ctx = useContext(OfflineContext);
  if (!ctx) {
    // Fallback: assume online if provider not mounted
    return {
      isOffline: false,
      connectionStatus: 'online',
    };
  }
  return ctx;
}

export default OfflineProvider;
