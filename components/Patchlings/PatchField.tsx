// components/Patchlings/PatchField.tsx
import React, { useState, useEffect, useContext, useRef, useCallback } from 'react';
import { useEmotionalResonanceContext } from '@/context/EmotionalResonanceContext';
import { VoiceContext } from '@/context/VoiceContext';
import { useDyslexiaFont } from '@/hooks/accessibility/useDyslexiaFont';
import { useCognitiveLoad } from '@/hooks/cognitive/useCognitiveLoad';
import GentleTitle from '../ui/GentleTitle';
import ResonanceIndicator from '../ui/ResonanceIndicator';
import { useSoulprintContinuity } from '@/hooks/soulprint/useSoulprintContinuity';

// Local className combiner – lightweight, production-usable
function cn(
  ...inputs: Array<
    | string
    | false
    | null
    | undefined
    | { [key: string]: boolean | undefined | null }
  >
): string {
  const classes: string[] = [];

  for (const input of inputs) {
    if (!input) continue;
    if (typeof input === 'string') {
      classes.push(input);
    } else if (typeof input === 'object') {
      for (const key in input) {
        if (input[key]) classes.push(key);
      }
    }
  }

  return classes.join(' ');
}

interface PatchFieldProps {
  id: string;
  label: string;
  initialValue?: string;
  type?: 'text' | 'number' | 'email' | 'password' | 'textarea';
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  maxLength?: number;
  minLength?: number;
  pattern?: string;
  error?: string | null;
  info?: string | null;
  onValueChange: (value: string) => void;
  onFocus?: () => void;
  onBlur?: () => void;
  autoComplete?: string;
  autoFocus?: boolean;
  patchConfig?: {
    resonanceSensitive?: boolean;
    cognitiveSimplification?: boolean;
    voiceCommands?: boolean;
  };
}

const PatchField: React.FC<PatchFieldProps> = ({
  id,
  label,
  initialValue = '',
  type = 'text',
  placeholder = '',
  required = false,
  disabled = false,
  maxLength,
  minLength,
  pattern,
  error = null,
  info = null,
  onValueChange,
  onFocus,
  onBlur,
  autoComplete = 'off',
  autoFocus = false,
  patchConfig = {
    resonanceSensitive: true,
    cognitiveSimplification: true,
    voiceCommands: true
  }
}) => {
  const [value, setValue] = useState<string>(initialValue);
  const [isFocused, setIsFocused] = useState(false);
  const inputRef = useRef<HTMLInputElement | HTMLTextAreaElement>(null);

  // Loosen the TS grip here – context shape has evolved
  const resonanceCtx = useContext(useEmotionalResonanceContext as any) as any;
  const resonanceState = resonanceCtx?.resonanceState;

  const voiceCtx = (useContext(VoiceContext as any) as any) || {};
  const { isVoiceActive, registerVoiceCommand, unregisterVoiceCommand } = voiceCtx;

  const { isDyslexic } = useDyslexiaFont();
  const { cognitiveLoadLevel } = useCognitiveLoad();
  const { soulprint } = useSoulprintContinuity();
  
  // Apply resonance-based styling
  const getResonanceStyle = useCallback(() => {
    if (!patchConfig.resonanceSensitive || !resonanceState) return {};
    
    const { phase, intensity } = resonanceState;
    const baseColors: Record<string, string> = {
      calm: 'rgba(200, 230, 255, 0.3)',
      content: 'rgba(220, 255, 220, 0.3)',
      uplifted: 'rgba(255, 245, 200, 0.3)',
      intense: 'rgba(255, 220, 180, 0.3)',
      turbulent: 'rgba(255, 200, 200, 0.3)',
    };

    const phaseColor = baseColors[phase] ?? 'rgba(220, 230, 240, 0.3)';
    const intensityModifier = Math.min(0.2 + (intensity * 0.1), 0.7);
    return {
      backgroundColor: phaseColor,
      borderColor: `rgba(100, 100, 100, ${0.1 + intensity * 0.2})`,
      boxShadow: isFocused ? `0 0 0 2px ${phaseColor}` : 'none',
      opacity: 0.9 + (intensityModifier * 0.1)
    };
  }, [resonanceState, isFocused, patchConfig.resonanceSensitive]);

  // Handle value changes
  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const newValue = e.target.value;
      setValue(newValue);
      onValueChange(newValue);
    },
    [onValueChange]
  );

  // Focus the field
  const focusField = useCallback(() => {
    if (inputRef.current && !disabled) {
      inputRef.current.focus();
    }
  }, [disabled]);

  // Clear the field
  const clearField = useCallback(() => {
    if (!disabled) {
      setValue('');
      onValueChange('');
    }
  }, [disabled, onValueChange]);

  // Register voice commands
  useEffect(() => {
    if (!patchConfig.voiceCommands || !isVoiceActive || disabled) return;

    const baseLabel = label.toLowerCase();
    const commands: Record<string, (...args: any[]) => void> = {
      [`focus ${baseLabel}`]: focusField,
      [`clear ${baseLabel}`]: clearField,
      [`set ${baseLabel} to *value`]: (newValue: string) => {
        setValue(newValue);
        onValueChange(newValue);
      }
    };

    Object.entries(commands).forEach(([command, action]) => {
      registerVoiceCommand?.(command, action);
    });

    return () => {
      Object.keys(commands).forEach(command => {
        unregisterVoiceCommand?.(command);
      });
    };
  }, [
    label,
    focusField,
    clearField,
    isVoiceActive,
    disabled,
    patchConfig.voiceCommands,
    registerVoiceCommand,
    unregisterVoiceCommand,
    onValueChange
  ]);

  // Cognitive load protection
  const isSimplified = patchConfig.cognitiveSimplification && cognitiveLoadLevel > 70;

  // Input field based on type
  const renderInput = () => {
    const commonProps = {
      id,
      ref: inputRef as any,
      value: value || '',
      onChange: handleChange,
      placeholder,
      required,
      disabled,
      maxLength,
      minLength,
      pattern,
      onFocus: () => {
        setIsFocused(true);
        onFocus?.();
      },
      onBlur: () => {
        setIsFocused(false);
        onBlur?.();
      },
      autoComplete,
      autoFocus,
      className: cn(
        'w-full p-3 rounded-lg transition-all duration-300 focus:outline-none',
        'bg-white bg-opacity-80 backdrop-blur-sm',
        isDyslexic ? 'font-opendyslexic' : 'font-sans',
        error ? 'border-2 border-red-300' : 'border border-gray-200',
        {
          'text-sm p-2': isSimplified,
          'animate-pulse': cognitiveLoadLevel > 80 && !disabled
        }
      ),
      style: getResonanceStyle(),
      'aria-invalid': !!error,
      'aria-describedby': error ? `${id}-error` : info ? `${id}-info` : undefined
    };

    if (type === 'textarea') {
      return (
        <textarea
          {...commonProps}
          rows={isSimplified ? 2 : 4}
          className={cn(commonProps.className, 'min-h-[100px]')}
        />
      );
    }

    return <input type={type} {...commonProps} />;
  };

  return (
    <div className="w-full space-y-2">
      <div className="flex items-center justify-between">
        <label
          htmlFor={id}
          className={cn(
            'block mb-1 font-medium',
            isDyslexic ? 'font-opendyslexic' : 'font-sans',
            {
              'text-sm': isSimplified,
              'opacity-70': disabled
            }
          )}
        >
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>

        {patchConfig.resonanceSensitive && !isSimplified && (
          <ResonanceIndicator size="small" />
        )}
      </div>

      <div className="relative">
        {renderInput()}

        {!isSimplified && value && !disabled && (
          <button
            type="button"
            onClick={clearField}
            className={cn(
              'absolute right-2 top-1/2 transform -translate-y-1/2',
              'w-6 h-6 flex items-center justify-center rounded-full',
              'bg-gray-200 hover:bg-gray-300 focus:outline-none focus:ring-1 focus:ring-gray-400',
              'transition-all duration-200'
            )}
            aria-label={`Clear ${label}`}
          >
            ×
          </button>
        )}
      </div>

      {(error || info) && !isSimplified && (
        <div
          id={error ? `${id}-error` : `${id}-info`}
          className={cn(
            'text-sm px-3 py-2 rounded-lg',
            error ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700',
            isDyslexic ? 'font-opendyslexic' : 'font-sans'
          )}
          role={error ? 'alert' : 'note'}
        >
          {error || info}
        </div>
      )}

      {isSimplified && cognitiveLoadLevel > 80 && (
        <div
          className={cn(
            'text-xs opacity-70',
            isDyslexic ? 'font-opendyslexic' : 'font-sans'
          )}
        >
          Simplified field due to cognitive load
        </div>
      )}

      {patchConfig.resonanceSensitive &&
        soulprint &&
        cognitiveLoadLevel < 75 &&
        !isSimplified && (
          <div
            className={cn(
              'text-xs opacity-50 mt-1 flex items-center',
              isDyslexic ? 'font-opendyslexic' : 'font-sans'
            )}
          >
            <span>Soulprint: {soulprint.slice(0, 8)}</span>
            <span className="mx-2">•</span>
            <span>Resonance: {resonanceState?.phase}</span>
          </div>
        )}
    </div>
  );
};

export default PatchField;
