'use client';

import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  type ReactNode,
} from 'react';

/**
 * Local structural type for tone interventions.
 * We only encode what this context actually needs.
 */
export type ToneSeverity = 'neutral' | 'low' | 'medium' | 'high';

export interface ToneIntervention {
  id: string;
  message: string;
  severity: ToneSeverity;
  needsAdjustment: boolean;
  harmonyScore: number;
}

interface InterventionLog {
  timestamp: string;
  message: string;
  intervention: ToneIntervention;
}

interface MissTrivContextType {
  interventions: ToneIntervention[];
  logIntervention: (message: string) => void;
  addIntervention: (intervention: ToneIntervention) => void;
  interventionLogs: InterventionLog[];
  harmonyScore: number;
  setHarmonyScore: (score: number) => void;
}

const MissTrivContext = createContext<MissTrivContextType>({
  interventions: [],
  logIntervention: () => {},
  addIntervention: () => {},
  interventionLogs: [],
  harmonyScore: 85,
  setHarmonyScore: () => {},
});

export const MissTrivProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [interventions, setInterventions] = useState<ToneIntervention[]>([]);
  const [interventionLogs, setInterventionLogs] = useState<InterventionLog[]>([]);
  const [harmonyScore, setHarmonyScoreState] = useState<number>(85);

  const logIntervention = useCallback(
    (message: string) => {
      const timestamp = new Date().toISOString();
      const logEntry: InterventionLog = {
        timestamp,
        message,
        intervention: {
          id: 'log',
          message: 'Log entry',
          severity: 'neutral',
          needsAdjustment: false,
          harmonyScore,
        },
      };
      // Keep last 100 entries
      setInterventionLogs((prev) => [...prev.slice(-99), logEntry]);
    },
    [harmonyScore],
  );

  const addIntervention = useCallback(
    (intervention: ToneIntervention) => {
      setInterventions((prev) => {
        // Prevent duplicates
        if (prev.some((i) => i.id === intervention.id)) return prev;
        return [...prev, intervention];
      });
      logIntervention(`New tone intervention: ${intervention.severity} issue detected`);
    },
    [logIntervention],
  );

  const setHarmonyScore = useCallback(
    (score: number) => {
      setHarmonyScoreState(score);
      if (Math.abs(harmonyScore - score) > 5) {
        logIntervention(`Harmony score updated: ${harmonyScore} → ${score}`);
      }
    },
    [harmonyScore, logIntervention],
  );

  return (
    <MissTrivContext.Provider
      value={{
        interventions,
        logIntervention,
        addIntervention,
        interventionLogs,
        harmonyScore,
        setHarmonyScore,
      }}
    >
      {children}
    </MissTrivContext.Provider>
  );
};

export const useMissTrivContext = () => useContext(MissTrivContext);

export default function AutoStubComponent() {
  return null;
}
