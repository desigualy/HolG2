'use client';

import React, {
  createContext,
  useState,
  useContext,
  type ReactNode
} from 'react';

import { useEmotionalResonance } from '@/hooks/emotional/useEmotionalResonance';
import type { EmotionalState } from '@/types/emotional';

// -------------------------------------------------------------
// Context shape
// -------------------------------------------------------------

interface SupportContextProps {
  currentStep: number;
  setCurrentStep: (step: number) => void;

  ticketUrgency: 'low' | 'medium' | 'high' | 'urgent';
  setTicketUrgency: (urgency: 'low' | 'medium' | 'high' | 'urgent') => void;

  emotionalState: EmotionalState;
}

// -------------------------------------------------------------
// Default values (safe placeholders)
// -------------------------------------------------------------

export const SupportContext = createContext<SupportContextProps>({
  currentStep: 1,
  setCurrentStep: () => {},
  ticketUrgency: 'medium',
  setTicketUrgency: () => {},
  emotionalState: {
    id: 'default',
    timestamp: Date.now(),
    dimensions: {
      calmness: 0.5,
      anxiety: 0.1,
      overwhelm: 0.1,
      excitement: 0.2,
      fatigue: 0.1,
    },
    resonanceVector: [0.5, 0.1, 0.1, 0.2, 0.1],
    stability: 0.75,
    metadata: { source: 'support_context_default' },
  },
});

// -------------------------------------------------------------
// Provider
// -------------------------------------------------------------

export const SupportProvider = ({ children }: { children: ReactNode }) => {
  const [currentStep, setCurrentStep] = useState<number>(1);

  const [ticketUrgency, setTicketUrgency] = useState<
    'low' | 'medium' | 'high' | 'urgent'
  >('medium');

  // Pull the REAL emotional state from the resonance engine
  const { emotionalState } = useEmotionalResonance();

  return (
    <SupportContext.Provider
      value={{
        currentStep,
        setCurrentStep,
        ticketUrgency,
        setTicketUrgency,
        emotionalState,
      }}
    >
      {children}
    </SupportContext.Provider>
  );
};

// -------------------------------------------------------------
// Optional convenience hook
// -------------------------------------------------------------

export function useSupport() {
  return useContext(SupportContext);
}

export default function AutoStubComponent() {
  return null;
}
