'use client';

// context/DogsBodContext.tsx

import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  ReactNode,
} from 'react';

/**
 * Local structural definition for a system fault.
 * This avoids depending on the stubbed '@/types/system' module.
 * If/when you promote a real SystemFault type there, you can
 * align this shape and switch the import back.
 */
export type FaultSeverity = 'info' | 'warning' | 'error' | 'critical';

export interface SystemFault {
  id: string;
  code: string;
  message: string;
  severity: FaultSeverity;
  timestamp: number;
  source?: string;
  metadata?: Record<string, unknown>;
  resolved?: boolean;
  resolvedAt?: number | null;
}

interface DogsBodContextType {
  activeFaults: SystemFault[];
  logActivity: (message: string) => void;
  addFault: (fault: SystemFault) => void;
  resolveFault: (faultId: string) => void;
}

const DogsBodContext = createContext<DogsBodContextType | undefined>(undefined);

interface DogsBodProviderProps {
  children: ReactNode;
}

/**
 * DogsBodProvider
 * Tracks active system faults and basic activity logging
 * for the DogsBod-i safety/diagnostics layer.
 */
export const DogsBodProvider: React.FC<DogsBodProviderProps> = ({ children }) => {
  const [activeFaults, setActiveFaults] = useState<SystemFault[]>([]);

  const logActivity = useCallback((message: string) => {
    // Simple runtime log – can later be wired into a real logging/telemetry pipeline
    if (typeof window !== 'undefined' && process.env.NODE_ENV !== 'production') {
      // eslint-disable-next-line no-console
      console.debug('[DogsBod]', message);
    }
  }, []);

  const addFault = useCallback(
    (fault: SystemFault) => {
      setActiveFaults((prev) => {
        const idx = prev.findIndex((f) => f.id === fault.id);

        // Update existing fault if it already exists
        if (idx !== -1) {
          const cloned = [...prev];
          cloned[idx] = {
            ...cloned[idx],
            ...fault,
            resolved: false,
            resolvedAt: null,
          };
          return cloned;
        }

        // Add new fault
        return [
          ...prev,
          {
            ...fault,
            resolved: fault.resolved ?? false,
            resolvedAt: fault.resolvedAt ?? null,
          },
        ];
      });

      logActivity(`FAULT: [${fault.code}] ${fault.message}`);
    },
    [logActivity],
  );

  const resolveFault = useCallback(
    (faultId: string) => {
      setActiveFaults((prev) =>
        prev.map((fault) =>
          fault.id === faultId
            ? {
                ...fault,
                resolved: true,
                resolvedAt: Date.now(),
              }
            : fault,
        ),
      );

      logActivity(`RESOLVED: fault ${faultId}`);
    },
    [logActivity],
  );

  const value: DogsBodContextType = {
    activeFaults,
    logActivity,
    addFault,
    resolveFault,
  };

  return <DogsBodContext.Provider value={value}>{children}</DogsBodContext.Provider>;
};

/**
 * Hook to access DogsBod context.
 * Throws loudly if used outside of provider so bugs surface fast.
 */
export const useDogsBodContext = (): DogsBodContextType => {
  const ctx = useContext(DogsBodContext);
  if (!ctx) {
    throw new Error('useDogsBodContext must be used within a DogsBodProvider');
  }
  return ctx;
};

// Default export as the provider for compatibility with any default imports
export default DogsBodProvider;
