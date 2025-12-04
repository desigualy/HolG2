'use client';

import React, {
  createContext,
  useContext,
  useState,
  type ReactNode,
} from 'react';

export type SupportCategory =
  | 'Booking'
  | 'Payment'
  | 'Account'
  | 'Technical'
  | 'Other';

export type EmotionalState = 'calm' | 'alert' | 'fatigue' | 'overload';

interface SupportContextValue {
  currentStep: number;
  setCurrentStep: (step: number) => void;

  ticketUrgency: SupportCategory | null;
  setTicketUrgency: (category: SupportCategory) => void;

  emotionalState: EmotionalState;
  setEmotionalState: (state: EmotionalState) => void;
}

const SupportContext = createContext<SupportContextValue | null>(null);

interface ProviderProps {
  children: ReactNode;
}

export const SupportProvider: React.FC<ProviderProps> = ({ children }) => {
  const [currentStep, setCurrentStep] = useState(1);
  const [ticketUrgency, setTicketUrgency] =
    useState<SupportCategory | null>(null);
  const [emotionalState, setEmotionalState] =
    useState<EmotionalState>('calm');

  const value: SupportContextValue = {
    currentStep,
    setCurrentStep,
    ticketUrgency,
    setTicketUrgency,
    emotionalState,
    setEmotionalState,
  };

  return (
    <SupportContext.Provider value={value}>
      {children}
    </SupportContext.Provider>
  );
};

export const useSupport = (): SupportContextValue => {
  const ctx = useContext(SupportContext);
  if (!ctx) {
    throw new Error('useSupport must be used inside SupportProvider');
  }
  return ctx;
};

export { SupportContext };
