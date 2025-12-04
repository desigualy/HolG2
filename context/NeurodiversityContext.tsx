'use client';

import React, {
  createContext,
  useContext,
  useState,
  ReactNode,
  useMemo,
} from 'react';

export type ProcessingStyle = 'linear' | 'branching' | 'visual' | 'verbal' | 'other';

export interface NeurodiversityProfile {
  prefersMinimalMotion?: boolean;
  prefersHighContrast?: boolean;
  processingStyle?: ProcessingStyle;
  notes?: string;
}

interface NeurodiversityContextValue {
  profile: NeurodiversityProfile | null;
  setProfile: (profile: NeurodiversityProfile | null) => void;
  updateProfile: (partial: Partial<NeurodiversityProfile>) => void;
}

const NeurodiversityContext = createContext<NeurodiversityContextValue | undefined>(
  undefined
);

export const NeurodiversityProvider = ({ children }: { children: ReactNode }) => {
  const [profile, setProfile] = useState<NeurodiversityProfile | null>(null);

  const updateProfile = (partial: Partial<NeurodiversityProfile>) => {
    setProfile(prev => ({
      ...(prev ?? {}),
      ...partial,
    }));
  };

  const value = useMemo(
    () => ({
      profile,
      setProfile,
      updateProfile,
    }),
    [profile]
  );

  return (
    <NeurodiversityContext.Provider value={value}>
      {children}
    </NeurodiversityContext.Provider>
  );
};

export const useNeurodiversity = (): NeurodiversityContextValue => {
  const ctx = useContext(NeurodiversityContext);
  if (!ctx) {
    throw new Error('useNeurodiversity must be used within a NeurodiversityProvider');
  }
  return ctx;
};

export default NeurodiversityContext;
