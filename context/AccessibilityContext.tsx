'use client';

import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

export interface AccessibilityContextValue {
  dyslexiaFontEnabled: boolean;
  cognitiveLoadReduced: boolean;
  toggleDyslexiaFont: () => void;
  toggleCognitiveLoad: () => void;
  setDyslexiaFont: (enabled: boolean) => void;
  setCognitiveLoad: (enabled: boolean) => void;
}

interface AccessibilityProviderProps {
  children: ReactNode;
}

const STORAGE_KEY = 'holidaygo2-accessibility-v1';

const AccessibilityContext = createContext<AccessibilityContextValue | undefined>(
  undefined,
);

export const AccessibilityProvider = ({ children }: AccessibilityProviderProps) => {
  const [dyslexiaFontEnabled, setDyslexiaFontEnabled] = useState(false);
  const [cognitiveLoadReduced, setCognitiveLoadReduced] = useState(false);

  // Hydrate from localStorage
  useEffect(() => {
    if (typeof window === 'undefined') return;

    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return;

      const parsed = JSON.parse(raw) as Partial<AccessibilityContextValue>;
      if (typeof parsed.dyslexiaFontEnabled === 'boolean') {
        setDyslexiaFontEnabled(parsed.dyslexiaFontEnabled);
      }
      if (typeof parsed.cognitiveLoadReduced === 'boolean') {
        setCognitiveLoadReduced(parsed.cognitiveLoadReduced);
      }
    } catch (error) {
      console.error('[accessibility] Failed to load accessibility settings', error);
    }
  }, []);

  // Persist to localStorage
  useEffect(() => {
    if (typeof window === 'undefined') return;

    try {
      const payload = JSON.stringify({
        dyslexiaFontEnabled,
        cognitiveLoadReduced,
      });
      window.localStorage.setItem(STORAGE_KEY, payload);
    } catch (error) {
      console.error('[accessibility] Failed to persist accessibility settings', error);
    }
  }, [dyslexiaFontEnabled, cognitiveLoadReduced]);

  const toggleDyslexiaFont = () => {
    setDyslexiaFontEnabled((prev) => !prev);
  };

  const toggleCognitiveLoad = () => {
    setCognitiveLoadReduced((prev) => !prev);
  };

  const setDyslexiaFont = (enabled: boolean) => {
    setDyslexiaFontEnabled(enabled);
  };

  const setCognitiveLoad = (enabled: boolean) => {
    setCognitiveLoadReduced(enabled);
  };

  const value: AccessibilityContextValue = useMemo(
    () => ({
      dyslexiaFontEnabled,
      cognitiveLoadReduced,
      toggleDyslexiaFont,
      toggleCognitiveLoad,
      setDyslexiaFont,
      setCognitiveLoad,
    }),
    [dyslexiaFontEnabled, cognitiveLoadReduced],
  );

  return (
    <AccessibilityContext.Provider value={value}>
      {children}
    </AccessibilityContext.Provider>
  );
};

export const useAccessibility = (): AccessibilityContextValue => {
  const ctx = useContext(AccessibilityContext);
  if (!ctx) {
    throw new Error('useAccessibility must be used within an AccessibilityProvider');
  }
  return ctx;
};

export default AccessibilityContext;
