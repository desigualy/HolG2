'use client';

import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  type ReactNode,
} from 'react';

import type { EmotionState } from '@/types/emotional';
import { useAccessibility } from '@/context/AccessibilityContext';
import { useEmotionalResonance } from '@/hooks/emotional/useEmotionalResonance';

// Local shape for form errors
type FormErrorMap = Record<string, string>;

interface FormContextValue {
  isSubmitting: boolean;
  isValidating: boolean;
  lastSubmittedAt: number | null;

  errors: FormErrorMap;
  emotion: EmotionState | null;

  setFieldError: (field: string, message: string | null) => void;
  clearErrors: () => void;
  setSubmitting: (submitting: boolean) => void;
  setValidating: (validating: boolean) => void;
  markSubmitted: () => void;

  hasErrors: () => boolean;
}

const FormContext = createContext<FormContextValue | undefined>(undefined);

interface FormProviderProps {
  children: ReactNode;
}

export const FormProvider: React.FC<FormProviderProps> = ({ children }) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isValidating, setIsValidating] = useState(false);
  const [lastSubmittedAt, setLastSubmittedAt] = useState<number | null>(null);
  const [errors, setErrors] = useState<FormErrorMap>({});
  const [emotion, setEmotion] = useState<EmotionState | null>(null);

  // Emotional hook
  const { emotionalState: resonanceEmotion } = useEmotionalResonance();

  // Accessibility hook – may be null depending on how the context is typed
  const accessibility = useAccessibility() as { cognitiveLoad?: number } | null;
  const cognitiveLoad = accessibility?.cognitiveLoad ?? 0;

  // ---- ERROR MANAGEMENT ----
  const setFieldError = useCallback(
    (field: string, message: string | null) => {
      setErrors((prev) => {
        const next = { ...prev };
        if (message) next[field] = message;
        else delete next[field];
        return next;
      });

      // Just logging here; no heal event hook to call
      console.debug(
        `[FormContext] Field validation: ${field}, error=${!!message}, load=${cognitiveLoad}`,
      );
    },
    [cognitiveLoad],
  );

  const clearErrors = useCallback(() => {
    setErrors({});
    console.debug('[FormContext] All form errors cleared.');
  }, []);

  // ---- SUBMISSION STATE ----
  const setSubmitting = useCallback(
    (submitting: boolean) => {
      setIsSubmitting(submitting);

      // Capture emotion snapshot when form is submitted
      if (submitting && resonanceEmotion) {
        setEmotion(resonanceEmotion as EmotionState);
      }
    },
    [resonanceEmotion],
  );

  const setValidating = useCallback((validating: boolean) => {
    setIsValidating(validating);
  }, []);

  const markSubmitted = useCallback(() => {
    setLastSubmittedAt(Date.now());
    console.debug(
      `[FormContext] Form submitted. errors=${Object.keys(errors).length}, load=${cognitiveLoad}`,
    );
  }, [errors, cognitiveLoad]);

  const hasErrors = useCallback(() => Object.keys(errors).length > 0, [errors]);

  const value: FormContextValue = {
    isSubmitting,
    isValidating,
    lastSubmittedAt,
    errors,
    emotion,
    setFieldError,
    clearErrors,
    setSubmitting,
    setValidating,
    markSubmitted,
    hasErrors,
  };

  return <FormContext.Provider value={value}>{children}</FormContext.Provider>;
};

export const useFormContext = (): FormContextValue => {
  const ctx = useContext(FormContext);
  if (!ctx) {
    throw new Error('useFormContext must be used within a FormProvider');
  }
  return ctx;
};

export default FormContext;
