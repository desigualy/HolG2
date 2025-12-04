'use client';

import {
  createContext,
  type ReactNode,
  useState,
  useEffect,
} from 'react';

//
// Types for layout-wide UI state
//
export interface LayoutContextValue {
  sidebarOpen: boolean;
  modalOpen: boolean;
  reducedMotion: boolean;
  setSidebarOpen: (v: boolean) => void;
  setModalOpen: (v: boolean) => void;
  setReducedMotion: (v: boolean) => void;
}

//
// Default context values
//
export const LayoutContext = createContext<LayoutContextValue>({
  sidebarOpen: false,
  modalOpen: false,
  reducedMotion: false,
  setSidebarOpen: () => {},
  setModalOpen: () => {},
  setReducedMotion: () => {},
});

//
// Provider
//
export const LayoutProvider = ({ children }: { children: ReactNode }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');

    const handler = (e: MediaQueryListEvent) => {
      setReducedMotion(e.matches);
    };

    // initial state
    setReducedMotion(media.matches);

    // listener
    media.addEventListener('change', handler);

    return () => {
      media.removeEventListener('change', handler);
    };
  }, []);

  return (
    <LayoutContext.Provider
      value={{
        sidebarOpen,
        modalOpen,
        reducedMotion,
        setSidebarOpen,
        setModalOpen,
        setReducedMotion,
      }}
    >
      {children}
    </LayoutContext.Provider>
  );
};

export default function AutoStubComponent() {
  return null;
}
