// context/HealContext.tsx
import React, { createContext, useContext, useState, useCallback } from 'react';
import { EmotionalState } from '@/types/emotional';

interface HealingLog {
  timestamp: string;
  message: string;
  state: EmotionalState;
  success: boolean;
}

interface HealContextType {
  activeDistress: EmotionalState[];
  logHealing: (message: string) => void;
  addDistress: (state: EmotionalState) => void;
  resolveDistress: (stateId: string) => void;
  healingLogs: HealingLog[];
}

const HealContext = createContext<HealContextType>({
  activeDistress: [],
  logHealing: () => {},
  addDistress: () => {},
  resolveDistress: () => {},
  healingLogs: [],
});

export const HealProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeDistress, setActiveDistress] = useState<EmotionalState[]>([]);
  const [healingLogs, setHealingLogs] = useState<HealingLog[]>([]);

  const logHealing = useCallback((message: string) => {
    const timestamp = new Date().toISOString();
    const logEntry: HealingLog = {
      timestamp,
      message,
      state: { id: 'log', type: 'log', message: 'Healing activity', intensity: 0 },
      success: true
    };
    setHealingLogs(prev => [...prev.slice(-99), logEntry]); // Keep last 100 entries
  }, []);

  const addDistress = useCallback((state: EmotionalState) => {
    setActiveDistress(prev => {
      // Prevent duplicates
      if (prev.some(s => s.id === state.id)) return prev;
      return [...prev, state];
    });
    logHealing(`New emotional distress detected: ${state.type}`);
  }, [logHealing]);

  const resolveDistress = useCallback((stateId: string) => {
    setActiveDistress(prev => prev.filter(s => s.id !== stateId));
    logHealing(`Emotional distress resolved: ${stateId}`);
  }, [logHealing]);

  return (
    <HealContext.Provider 
      value={{ 
        activeDistress, 
        logHealing,
        addDistress,
        resolveDistress,
        healingLogs
      }}
    >
      {children}
    </HealContext.Provider>
  );
};

export const useHealContext = () => useContext(HealContext);
export default function AutoStubComponent() { return null; }
