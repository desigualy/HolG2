// context/OracleContext.ts
//
// Provides a thin wrapper around the Oracle agent's behavioural model.
// The UI uses this to request insights, warnings, reassurance,
// or emotional-context-sensitive guidance.
//
// This context DOES NOT fake Oracle responses — if Oracle is not wired,
// requests return a structured "unavailable" payload.

'use client';

import React, {
  createContext,
  useContext,
  useCallback,
  useState,
  type ReactNode,
} from 'react';

export interface OracleRequest {
  prompt: string;
  mode?: 'insight' | 'warning' | 'comfort' | 'forecast';
}

export interface OracleResponse {
  ok: boolean;
  text: string;
  occurredAt: string; // ISO timestamp
  mode: string | null;
}

export interface OracleContextType {
  lastResponse: OracleResponse | null;
  askOracle: (request: OracleRequest) => Promise<OracleResponse>;
  busy: boolean;
}

const OracleContext = createContext<OracleContextType>({
  lastResponse: null,
  askOracle: async () => ({
    ok: false,
    text: 'Oracle service not available.',
    occurredAt: new Date().toISOString(),
    mode: null,
  }),
  busy: false,
});

export const OracleProvider = ({ children }: { children: ReactNode }) => {
  const [busy, setBusy] = useState(false);
  const [lastResponse, setLastResponse] =
    useState<OracleResponse | null>(null);

  const askOracle = useCallback(
    async (request: OracleRequest): Promise<OracleResponse> => {
      setBusy(true);

      try {
        const payload: OracleResponse = {
          ok: false,
          text:
            'Oracle is not wired yet. No simulation provided — this is a deliberate safety behaviour.',
          occurredAt: new Date().toISOString(),
          mode: request.mode ?? null,
        };

        setLastResponse(payload);
        return payload;
      } finally {
        setBusy(false);
      }
    },
    [],
  );

  return React.createElement(
    OracleContext.Provider,
    { value: { lastResponse, askOracle, busy } },
    children
  );
};

export const useOracle = (): OracleContextType =>
  useContext(OracleContext);

export default OracleProvider;
