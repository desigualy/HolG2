// context/JourneyContext.tsx
//
// Manages active journey state: selected trip, legs,
// routing decisions, emotional overlays and stage progression.
//
// This context powers itinerary creation, editing,
// and resonance-aware navigation in the UI.

'use client';

import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  type ReactNode,
} from 'react';

export interface JourneyLeg {
  id: string;
  from: string;
  to: string;
  departure: string;
  arrival: string;
  price: number;
  carrier?: string;
  emotionalLoad?: number;
}

export interface JourneyDetails {
  tripId: string | null;
  origin: string | null;
  destination: string | null;
  startDate: string | null;
  endDate: string | null;
  legs: JourneyLeg[];
  totalPrice: number;
  resonanceScore?: number;
}

export interface JourneyContextType {
  journey: JourneyDetails;
  setJourney: (data: Partial<JourneyDetails>) => void;
  addLeg: (leg: JourneyLeg) => void;
  removeLeg: (legId: string) => void;
  clearJourney: () => void;
}

const defaultJourney: JourneyDetails = {
  tripId: null,
  origin: null,
  destination: null,
  startDate: null,
  endDate: null,
  legs: [],
  totalPrice: 0,
  resonanceScore: undefined,
};

const JourneyContext = createContext<JourneyContextType>({
  journey: defaultJourney,
  setJourney: () => {},
  addLeg: () => {},
  removeLeg: () => {},
  clearJourney: () => {},
});

export const JourneyProvider = ({ children }: { children: ReactNode }) => {
  const [journey, setJourneyState] = useState<JourneyDetails>(defaultJourney);

  const setJourney = useCallback((data: Partial<JourneyDetails>) => {
    setJourneyState((prev) => {
      const updated = { ...prev, ...data };
      updated.totalPrice = updated.legs.reduce(
        (sum, l) => sum + (l.price || 0),
        0,
      );
      return updated;
    });
  }, []);

  const addLeg = useCallback((leg: JourneyLeg) => {
    setJourneyState((prev) => {
      const legs = [...prev.legs, leg];
      return {
        ...prev,
        legs,
        totalPrice: legs.reduce((s, l) => s + (l.price || 0), 0),
      };
    });
  }, []);

  const removeLeg = useCallback((legId: string) => {
    setJourneyState((prev) => {
      const legs = prev.legs.filter((l) => l.id !== legId);
      return {
        ...prev,
        legs,
        totalPrice: legs.reduce((s, l) => s + (l.price || 0), 0),
      };
    });
  }, []);

  const clearJourney = useCallback(() => {
    setJourneyState(defaultJourney);
  }, []);

  return (
    <JourneyContext.Provider
      value={{ journey, setJourney, addLeg, removeLeg, clearJourney }}
    >
      {children}
    </JourneyContext.Provider>
  );
};

export const useJourney = (): JourneyContextType => useContext(JourneyContext);

export default JourneyProvider;
