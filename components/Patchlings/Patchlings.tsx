// components/Patchlings/Patchlings.tsx
import React, { useState, useEffect, useCallback } from 'react';
import { useEmotionalResonanceContext } from '@/context/EmotionalResonanceContext';
import { VoiceContext } from '@/context/VoiceContext';
import { useDyslexiaFont } from '@/hooks/accessibility/useDyslexiaFont';
import { useCognitiveLoad } from '@/hooks/cognitive/useCognitiveLoad';
import GentleTitle from '../ui/GentleTitle';
import ResonanceIndicator from '../ui/ResonanceIndicator';
import { useSoulprintContinuity } from '@/hooks/soulprint/useSoulprintContinuity';
import PatchField from './PatchField';

// ---------- Local canonical types (no dependency on JS module) ----------

// Must match PatchFieldProps["type"] from PatchField.tsx
export type PatchFieldType =
  | 'number'
  | 'textarea'
  | 'text'
  | 'email'
  | 'password';

export interface PatchFieldConfig {
  id: string;
  label: string;
  type?: PatchFieldType;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  maxLength?: number;
  minLength?: number;
  pattern?: string;
  errorMessage?: string;
  patternErrorMessage?: string;
  minLengthErrorMessage?: string;
  maxLengthErrorMessage?: string;
  info?: string;
  autoComplete?: string;
  autoFocus?: boolean;
}

export type PatchFormValues = Record<string, string>;

// Local className combiner – avoids relying on missing cn export
function cn(...classes: Array<string | null | undefined | false>): string {
  return classes.filter(Boolean).join(' ');
}

interface PatchlingsProps {
  fields: PatchFieldConfig[];
  onSubmit: (values: PatchFormValues) => Promise<void>;
  submitText?: string;
  resetText?: string;
  formTitle?: string;
  formDescription?: string;
  initialValues?: PatchFormValues;
  maxCognitiveLoad?: number;
  resonanceSensitive?: boolean;
}

const Patchlings: React.FC<PatchlingsProps> = ({
  fields,
  onSubmit,
  submitText = 'Submit',
  resetText = 'Reset',
  formTitle = 'Gentle Form',
  formDescription = 'Please fill in the details below',
  initialValues,
  maxCognitiveLoad = 75,
  resonanceSensitive = true,
}) => {
  const [formValues, setFormValues] = useState<PatchFormValues>(
    initialValues ?? {},
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  // Contexts – cast to any to avoid TS noise while keeping runtime behaviour intact
  const resonanceCtx = useEmotionalResonanceContext() as any;
  const voiceCtx = React.useContext(VoiceContext as any) as any;
  const { isDyslexic } = useDyslexiaFont();
  const cognitiveCtx = useCognitiveLoad() as any;
  const soulprintCtx = useSoulprintContinuity() as any;

  const { resonanceState } = resonanceCtx || {};
  const {
    isVoiceActive,
    registerVoiceCommand,
    unregisterVoiceCommand,
  } = voiceCtx || {};
  const { cognitiveLoadLevel } = cognitiveCtx || { cognitiveLoadLevel: 0 };
  const { soulprint } = soulprintCtx || {};

  // Apply resonance-based styling
  const getResonanceStyle = useCallback(() => {
    if (!resonanceSensitive || !resonanceState) return {};

    const { phase, intensity } = resonanceState as {
      phase: string;
      intensity: number;
    };

    const baseColors: Record<string, string> = {
      calm: 'rgba(200, 230, 255, 0.3)',
      content: 'rgba(220, 255, 220, 0.3)',
      uplifted: 'rgba(255, 245, 200, 0.3)',
      intense: 'rgba(255, 220, 180, 0.3)',
      turbulent: 'rgba(255, 200, 200, 0.3)',
    };

    const bg = baseColors[phase] ?? 'rgba(240, 240, 240, 0.4)';
    const safeIntensity = Math.max(0, Math.min(1, intensity ?? 0));

    return {
      backgroundColor: bg,
      borderColor: `rgba(100, 100, 100, ${0.1 + safeIntensity * 0.2})`,
      boxShadow: `0 4px 20px rgba(0, 0, 0, ${0.05 + safeIntensity * 0.05})`,
    };
  }, [resonanceState, resonanceSensitive]);

  // Handle field value changes
  const handleValueChange = useCallback(
    (fieldId: string, value: string) => {
      setFormValues((prev: PatchFormValues) => ({
        ...prev,
        [fieldId]: value,
      }));

      // Clear error when field changes
      if (errors[fieldId]) {
        setErrors(prevErrors => {
          const next = { ...prevErrors };
          delete next[fieldId];
          return next;
        });
      }
    },
    [errors],
  );

  // Validate form
  const validateForm = useCallback(() => {
    const newErrors: Record<string, string> = {};

    fields.forEach((field: PatchFieldConfig) => {
      const value = formValues[field.id];

      if (field.required && !value?.trim()) {
        newErrors[field.id] =
          field.errorMessage || `${field.label} is required`;
      }

      if (field.pattern && value) {
        const regex = new RegExp(field.pattern);
        if (!regex.test(value)) {
          newErrors[field.id] =
            field.patternErrorMessage || `Invalid ${field.label} format`;
        }
      }

      if (field.minLength && (value?.length || 0) < field.minLength) {
        newErrors[field.id] =
          field.minLengthErrorMessage ||
          `${field.label} must be at least ${field.minLength} characters`;
      }

      if (field.maxLength && (value?.length || 0) > field.maxLength) {
        newErrors[field.id] =
          field.maxLengthErrorMessage ||
          `${field.label} must be less than ${field.maxLength} characters`;
      }
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [fields, formValues]);

  // Handle form submission
  const handleSubmit = useCallback(
    async (e?: React.FormEvent) => {
      e?.preventDefault();

      if (cognitiveLoadLevel > maxCognitiveLoad) {
        setSubmitStatus({
          type: 'error',
          message: 'Cognitive load too high. Please complete this later.',
        });
        return;
      }

      if (!validateForm()) {
        setSubmitStatus({
          type: 'error',
          message: 'Please correct the errors in the form.',
        });
        return;
      }

      setIsSubmitting(true);
      setSubmitStatus(null);

      try {
        await onSubmit(formValues);
        setSubmitStatus({
          type: 'success',
          message: 'Form submitted successfully.',
        });
      } catch (error) {
        const message =
          error instanceof Error ? error.message : 'Submission failed';
        setSubmitStatus({
          type: 'error',
          message: `Error: ${message}`,
        });
      } finally {
        setIsSubmitting(false);
      }
    },
    [formValues, onSubmit, validateForm, cognitiveLoadLevel, maxCognitiveLoad],
  );

  // Reset form
  const handleReset = useCallback(() => {
    setFormValues(initialValues ?? {});
    setErrors({});
    setSubmitStatus(null);
  }, [initialValues]);

  // Register voice commands (if available)
  useEffect(() => {
    if (!isVoiceActive || !registerVoiceCommand) return;

    const commands: Record<string, (...args: any[]) => void> = {
      'submit form': handleSubmit,
      'reset form': handleReset,
      'focus field': (fieldId: string) => {
        const fieldElement = document.getElementById(fieldId);
        if (fieldElement && 'focus' in fieldElement) {
          (fieldElement as HTMLElement).focus();
        }
      },
    };

    Object.entries(commands).forEach(([command, action]) => {
      registerVoiceCommand(command, action);
    });

    return () => {
      if (!unregisterVoiceCommand) return;
      Object.keys(commands).forEach(command => {
        unregisterVoiceCommand(command);
      });
    };
  }, [
    isVoiceActive,
    registerVoiceCommand,
    unregisterVoiceCommand,
    handleSubmit,
    handleReset,
  ]);

  // Auto-hide success message
  useEffect(() => {
    if (submitStatus?.type === 'success') {
      const timer = setTimeout(() => {
        setSubmitStatus(null);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [submitStatus]);

  // Cognitive load protection
  const isSimplified = cognitiveLoadLevel > maxCognitiveLoad;
  const canSubmit = cognitiveLoadLevel <= maxCognitiveLoad && !isSubmitting;

  return (
    <div
      className={cn(
        'rounded-2xl p-6 w-full max-w-2xl mx-auto',
        'border-2 transition-all duration-500',
      )}
      style={getResonanceStyle()}
      aria-live="polite"
      aria-label="Patchlings form container"
    >
      <div className="flex items-center justify-between mb-6">
        <GentleTitle className="text-2xl">{formTitle}</GentleTitle>
        {resonanceSensitive && <ResonanceIndicator />}
      </div>

      {formDescription && (
        <p
          className={cn(
            'mb-6 opacity-80',
            isDyslexic ? 'font-opendyslexic' : 'font-sans',
          )}
        >
          {formDescription}
        </p>
      )}

      <form onSubmit={handleSubmit}>
        <div className="space-y-5 mb-6">
          {fields.map((field: PatchFieldConfig) => (
            <PatchField
              key={field.id}
              id={field.id}
              label={field.label}
              // Now correctly typed: PatchFieldType | undefined
              type={field.type ?? 'text'}
              placeholder={field.placeholder}
              required={field.required}
              disabled={field.disabled || isSubmitting || isSimplified}
              maxLength={field.maxLength}
              minLength={field.minLength}
              pattern={field.pattern}
              error={errors[field.id]}
              info={field.info}
              initialValue={formValues[field.id] || ''}
              onValueChange={value => handleValueChange(field.id, value)}
              autoComplete={field.autoComplete}
              autoFocus={field.autoFocus}
              patchConfig={{
                resonanceSensitive,
                cognitiveSimplification: true,
                voiceCommands: true,
              }}
            />
          ))}
        </div>

        {/* Status message */}
        {submitStatus && (
          <div
            className={cn(
              'mb-5 p-4 rounded-lg transition-all duration-500 flex items-center',
              submitStatus.type === 'success'
                ? 'bg-green-100 text-green-700'
                : 'bg-red-100 text-red-700',
              isDyslexic ? 'font-opendyslexic' : 'font-sans',
            )}
            role={submitStatus.type === 'success' ? 'status' : 'alert'}
          >
            <span className="text-xl mr-3">
              {submitStatus.type === 'success' ? '✅' : '⚠️'}
            </span>
            <span>{submitStatus.message}</span>
          </div>
        )}

        {/* Form actions */}
        <div
          className={cn(
            'flex flex-wrap gap-3',
            isSimplified ? 'justify-center' : 'justify-end',
          )}
        >
          <button
            type="button"
            onClick={handleReset}
            disabled={isSubmitting || isSimplified}
            className={cn(
              'px-6 py-3 rounded-lg transition-all',
              'bg-gray-100 hover:bg-gray-200',
              'focus:outline-none focus:ring-2 focus:ring-gray-300',
              'disabled:opacity-50 disabled:cursor-not-allowed',
              isDyslexic
                ? 'font-opendyslexic font-semibold'
                : 'font-sans font-medium',
            )}
            aria-label="Reset form"
          >
            {resetText}
          </button>

          <button
            type="submit"
            disabled={!canSubmit}
            className={cn(
              'px-6 py-3 rounded-lg transition-all flex items-center',
              'bg-blue-500 text-white hover:bg-blue-600',
              'focus:outline-none focus:ring-2 focus:ring-blue-300',
              'disabled:opacity-70 disabled:cursor-not-allowed',
              isSubmitting ? 'animate-pulse' : '',
              isDyslexic
                ? 'font-opendyslexic font-semibold'
                : 'font-sans font-medium',
            )}
            aria-busy={isSubmitting}
            aria-live="polite"
          >
            {isSubmitting ? (
              <>
                <span className="animate-spin mr-2">🌀</span>
                Processing...
              </>
            ) : (
              submitText
            )}
          </button>
        </div>
      </form>

      {/* Cognitive load notice */}
      {isSimplified && (
        <div
          className={cn(
            'mt-4 pt-4 border-t border-gray-200 text-center',
            isDyslexic ? 'font-opendyslexic' : 'font-sans',
          )}
        >
          <p className="text-sm opacity-70">
            Form simplified due to cognitive load.
          </p>
        </div>
      )}

      {/* Soulprint context */}
      {resonanceSensitive && soulprint && cognitiveLoadLevel < 70 && (
        <div
          className={cn(
            'mt-6 pt-4 border-t border-gray-200 text-xs text-center opacity-60',
            isDyslexic ? 'font-opendyslexic' : 'font-sans',
          )}
        >
          <p>Soulprint ID: {String(soulprint).slice(0, 8)}</p>
          <p>Resonance phase: {resonanceState?.phase}</p>
          <p>Form protected by Oracle resonance stabilization</p>
        </div>
      )}
    </div>
  );
};

export default Patchlings;
