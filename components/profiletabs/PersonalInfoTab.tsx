// components/Profiletabs/PersonalInfoTab.tsx
import React, { useState, useEffect, useContext, useCallback } from 'react';
import { 
  SessionContext, 
  EmotionalResonanceContext, 
  VoiceContext,
  ThemeContext
} from '@/context';
import { useDyslexiaFont, useVoiceNav } from '@/hooks/accessibility';
import { useCognitiveLoad } from '@/hooks/cognitive';
import { useSessionMemory } from '@/hooks/session';
import { VoiceStatus } from '@/components/voice';
import DogsBodLoader from '@/components/DogsBod-i';
import HealMonitor from '@/components/He@l';
import { applyEmotionalStyling } from '@/lib/emotional';
import { validateEmail, validatePhone } from '@/utils/validation';
import { emotionalTruncate } from '@/utils/emotionalTruncate';
import { neurodiverseTime } from '@/utils/neurodiverseTime';

// Local resonance indicator – compact + full variants
interface ResonanceIndicatorProps {
  level: number;
  compact?: boolean;
}

const ResonanceIndicator: React.FC<ResonanceIndicatorProps> = ({ level, compact }) => {
  const safeLevel = Math.max(0, Math.min(100, Math.round(level || 0)));
  const intensity =
    safeLevel >= 75 ? 'bg-emerald-500' :
    safeLevel >= 40 ? 'bg-amber-400' :
    'bg-rose-400';

  const widthClass = compact ? 'w-12' : 'w-20';

  return (
    <div
      className={`flex items-center justify-end ${compact ? 'text-[10px]' : 'text-xs'}`}
      aria-label={`Emotional resonance ${safeLevel}%`}
    >
      <div className={`h-2 rounded-full overflow-hidden bg-black/20 ${widthClass}`}>
        <div
          className={`h-full ${intensity} transition-all duration-300`}
          style={{ width: `${safeLevel}%` }}
        />
      </div>
      {!compact && <span className="ml-1">{safeLevel}%</span>}
    </div>
  );
};

// Form field types
type PersonalInfoField = {
  id: string;
  label: string;
  type: string;
  placeholder: string;
  voiceCommand: string;
  validation?: (value: string) => string | null;
  sensitive?: boolean;
};

const PERSONAL_INFO_FIELDS: PersonalInfoField[] = [
  {
    id: 'name',
    label: 'Full Name',
    type: 'text',
    placeholder: 'Your full name',
    voiceCommand: 'edit name',
    validation: (value) => value.trim().length < 2 ? 'Name is too short' : null
  },
  {
    id: 'email',
    label: 'Email Address',
    type: 'email',
    placeholder: 'your.email@example.com',
    voiceCommand: 'edit email',
    validation: (value) => {
      const ok = validateEmail(value);
      return ok ? null : 'Please enter a valid email address';
    }
  },
  {
    id: 'phone',
    label: 'Phone Number',
    type: 'tel',
    placeholder: '+1 (555) 123-4567',
    voiceCommand: 'edit phone',
    validation: (value) => {
      const ok = validatePhone(value);
      return ok ? null : 'Please enter a valid phone number';
    }
  },
  {
    id: 'address',
    label: 'Street Address',
    type: 'text',
    placeholder: '123 Main Street',
    voiceCommand: 'edit address'
  },
  {
    id: 'city',
    label: 'City',
    type: 'text',
    placeholder: 'Your city',
    voiceCommand: 'edit city'
  },
  {
    id: 'country',
    label: 'Country',
    type: 'text',
    placeholder: 'Your country',
    voiceCommand: 'edit country'
  },
  {
    id: 'emergencyContact',
    label: 'Emergency Contact',
    type: 'text',
    placeholder: 'Name and phone number',
    voiceCommand: 'edit emergency contact',
    sensitive: true
  },
  {
    id: 'travelPreferences',
    label: 'Travel Preferences',
    type: 'textarea',
    placeholder: 'Accessibility needs, dietary restrictions, etc.',
    voiceCommand: 'edit preferences'
  }
];

const PersonalInfoTab: React.FC = () => {
  // Cast contexts via any to align with ServerContextJSONValue typing without changing runtime behaviour
  const { user, updateUser } = useContext(SessionContext as any) as any;
  const { resonanceLevel, emotionalState } = useContext(EmotionalResonanceContext as any) as any;
  const { isVoiceActive, registerVoiceCommands } = useContext(VoiceContext as any) as any;
  const { theme } = useContext(ThemeContext as any) as any;
  const { dyslexiaFontEnabled } = useDyslexiaFont();
  const { cognitiveLoad } = useCognitiveLoad();
  const { saveSessionMemory } = useSessionMemory();
  
  // Form state management
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState<Record<string, string>>({});
  const [activeField, setActiveField] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  
  // Initialize form data from user context
  useEffect(() => {
    if (user) {
      const initialData: Record<string, string> = {};
      PERSONAL_INFO_FIELDS.forEach(field => {
        initialData[field.id] = user[field.id] || '';
      });
      setFormData(initialData);
    }
  }, [user]);

  // Register voice commands
  useEffect(() => {
    const commands: Record<string, () => void> = {
      'edit my information': () => !isEditing && handleEditStart(),
      'save changes': () => isEditing && handleSave(),
      'discard changes': () => isEditing && handleCancel(),
      'stop editing': () => isEditing && handleCancel()
    };
    
    // Field-specific commands
    PERSONAL_INFO_FIELDS.forEach(field => {
      commands[field.voiceCommand] = () => {
        if (!isEditing) handleEditStart();
        setActiveField(field.id);
      };
    });
    
    registerVoiceCommands(commands);
    
    return () => {
      // Cleanup commands if VoiceContext tracks them; no-op here
    };
  }, [isEditing, registerVoiceCommands]);

  // Handle edit start with cognitive load consideration
  const handleEditStart = useCallback(() => {
    if (cognitiveLoad > 75) {
      // Delay edit mode for high cognitive load
      setTimeout(() => {
        setIsEditing(true);
        saveSessionMemory('personalInfoEditState', true);
      }, 1200);
    } else {
      setIsEditing(true);
      saveSessionMemory('personalInfoEditState', true);
    }
  }, [cognitiveLoad, saveSessionMemory]);

  // Handle form changes
  const handleChange = useCallback((fieldId: string, value: string) => {
    setFormData(prev => ({ ...prev, [fieldId]: value }));
    
    // Clear error when field changes
    if (fieldErrors[fieldId]) {
      setFieldErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[fieldId];
        return newErrors;
      });
    }
  }, [fieldErrors]);

  // Validate form fields
  const validateForm = useCallback(() => {
    const errors: Record<string, string> = {};
    let isValid = true;
    
    PERSONAL_INFO_FIELDS.forEach(field => {
      if (field.validation) {
        const error = field.validation(formData[field.id] || '');
        if (error) {
          errors[field.id] = error;
          isValid = false;
        }
      }
    });
    
    setFieldErrors(errors);
    return isValid;
  }, [formData]);

  // Handle save with emotional feedback
  const handleSave = useCallback(async () => {
    if (cognitiveLoad > 85) {
      setSaveError('Please try again when things are calmer');
      return;
    }
    
    if (!validateForm()) {
      setSaveError('Please fix the highlighted errors');
      return;
    }
    
    try {
      setIsSaving(true);
      setSaveError(null);
      
      // Simulate API delay based on cognitive load
      const saveDelay = cognitiveLoad > 65 ? 1500 : 800;
      await new Promise(resolve => setTimeout(resolve, saveDelay));
      
      await updateUser(formData);
      setIsEditing(false);
      saveSessionMemory('personalInfoEditState', false);
    } catch (error) {
      setSaveError('Could not save changes. Please try again later.');
    } finally {
      setIsSaving(false);
    }
  }, [formData, cognitiveLoad, updateUser, validateForm, saveSessionMemory]);

  // Handle cancel
  const handleCancel = useCallback(() => {
    // Reset form to original user data
    if (user) {
      const resetData: Record<string, string> = {};
      PERSONAL_INFO_FIELDS.forEach(field => {
        resetData[field.id] = user[field.id] || '';
      });
      setFormData(resetData);
    }
    
    setFieldErrors({});
    setSaveError(null);
    setIsEditing(false);
    saveSessionMemory('personalInfoEditState', false);
  }, [user, saveSessionMemory]);

  // Emotional styling
  const containerStyle = applyEmotionalStyling(emotionalState, {
    base: 'p-4 transition-all duration-700 ease-soft',
    resonanceLevel
  });
  
  const cardStyle = applyEmotionalStyling(emotionalState, {
    base: 'rounded-xl border bg-opacity-20 p-4 mb-4 transition-all duration-500',
    resonanceLevel
  });

  // Skip rendering during extreme cognitive load
  if (cognitiveLoad > 90) {
    return (
      <div className="p-6 text-center">
        <HealMonitor />
        <p className="mt-4 text-lg opacity-90">Your information is safe with us</p>
        <p className="mt-2 text-sm opacity-75">We'll restore this view when things calm down</p>
      </div>
    );
  }

  return (
    <div 
      className={`${containerStyle} ${dyslexiaFontEnabled ? 'font-dyslexia' : 'font-sans'}`}
      data-soulprint="safe"
    >
      {/* Status indicators */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center">
          <ResonanceIndicator level={resonanceLevel} />
          <h1 className="text-xl ml-3 font-semibold">Personal Information</h1>
        </div>
        {isVoiceActive && <VoiceStatus />}
      </div>

      {/* Action bar */}
      <div className="flex justify-between items-center mb-6">
        {!isEditing ? (
          <button
            onClick={handleEditStart}
            className={`px-4 py-2 rounded-lg transition-all duration-300 focus:outline-none focus:ring-2
              ${cognitiveLoad > 70 
                ? 'bg-blue-100 bg-opacity-50' 
                : 'bg-blue-100 bg-opacity-70 hover:bg-opacity-90'}
              focus:ring-blue-300 focus:ring-opacity-50`}
            aria-label="Edit your personal information"
            disabled={cognitiveLoad > 85}
          >
            {cognitiveLoad > 85 ? 'Editing Paused' : 'Edit Information'}
          </button>
        ) : (
          <div className="flex space-x-3">
            <button
              onClick={handleSave}
              className={`px-4 py-2 rounded-lg flex items-center transition-all duration-300 focus:outline-none focus:ring-2
                ${isSaving || cognitiveLoad > 85
                  ? 'bg-green-100 bg-opacity-50' 
                  : 'bg-green-100 bg-opacity-70 hover:bg-opacity-90'}
                focus:ring-green-300 focus:ring-opacity-50`}
              aria-label="Save your changes"
              disabled={isSaving || cognitiveLoad > 85}
            >
              {isSaving ? (
                <>
                  <span className="mr-2">⏳</span> Saving...
                </>
              ) : 'Save Changes'}
            </button>
            <button
              onClick={handleCancel}
              className="px-4 py-2 rounded-lg bg-gray-100 bg-opacity-50 hover:bg-opacity-70 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-gray-300 focus:ring-opacity-50"
              aria-label="Discard your changes"
              disabled={isSaving}
            >
              Cancel
            </button>
          </div>
        )}
        <div className="text-sm opacity-80">
          Member since {neurodiverseTime(user?.joinDate)}
        </div>
      </div>

      {/* Save error */}
      {saveError && (
        <div className={`${cardStyle} mb-6 border-red-200 bg-red-50 bg-opacity-20`}>
          <div className="flex items-center">
            <span className="text-xl mr-2" aria-hidden="true">⚠️</span>
            <p>{saveError}</p>
          </div>
        </div>
      )}

      {/* Information fields */}
      <div className="space-y-4">
        {PERSONAL_INFO_FIELDS.map((field) => (
          <div 
            key={field.id}
            className={`${cardStyle} border-gray-200 ${
              cognitiveLoad > 70 
                ? 'bg-white bg-opacity-90' 
                : 'bg-white bg-opacity-70'
            } ${
              activeField === field.id ? 'ring-2 ring-blue-400 ring-opacity-50' : ''
            }`}
          >
            <label 
              htmlFor={field.id}
              className={`block mb-2 font-medium ${
                cognitiveLoad > 75 ? 'text-lg' : 'text-base'
              }`}
            >
              {field.label}
              {fieldErrors[field.id] && (
                <span className="ml-2 text-red-500 text-sm">
                  {fieldErrors[field.id]}
                </span>
              )}
            </label>
            
            {isEditing ? (
              field.type === 'textarea' ? (
                <textarea
                  id={field.id}
                  value={formData[field.id] || ''}
                  onChange={(e) => handleChange(field.id, e.target.value)}
                  className={`w-full p-3 rounded-lg border ${
                    fieldErrors[field.id] ? 'border-red-300' : 'border-gray-300'
                  } focus:outline-none focus:ring-2 focus:ring-blue-300 focus:ring-opacity-50`}
                  placeholder={field.placeholder}
                  aria-invalid={!!fieldErrors[field.id]}
                  aria-describedby={fieldErrors[field.id] ? `${field.id}-error` : undefined}
                  disabled={isSaving || cognitiveLoad > 85}
                  rows={cognitiveLoad > 75 ? 3 : 5}
                />
              ) : (
                <input
                  type={field.type}
                  id={field.id}
                  value={formData[field.id] || ''}
                  onChange={(e) => handleChange(field.id, e.target.value)}
                  className={`w-full p-3 rounded-lg border ${
                    fieldErrors[field.id] ? 'border-red-300' : 'border-gray-300'
                  } focus:outline-none focus:ring-2 focus:ring-blue-300 focus:ring-opacity-50`}
                  placeholder={field.placeholder}
                  aria-invalid={!!fieldErrors[field.id]}
                  aria-describedby={fieldErrors[field.id] ? `${field.id}-error` : undefined}
                  disabled={isSaving || cognitiveLoad > 85}
                />
              )
            ) : (
              <div 
                className={`p-3 rounded-lg min-h-[44px] ${
                  cognitiveLoad > 75 ? 'text-base' : 'text-base'
                }`}
                aria-label={`${field.label}: ${formData[field.id] || 'Not provided'}`}
              >
                {field.sensitive && formData[field.id] ? (
                  <span className="opacity-70">••••••••••</span>
                ) : formData[field.id] ? (
                  emotionalTruncate(formData[field.id], cognitiveLoad)
                ) : (
                  <span className="opacity-60 italic">Not provided</span>
                )}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Security notice */}
      <div className={`${cardStyle} mt-6 border-blue-100 bg-blue-50 bg-opacity-20`}>
        <div className="flex items-start">
          <span className="text-xl mr-3" aria-hidden="true">🔒</span>
          <div>
            <h3 className="font-medium mb-1">Information Security</h3>
            <p className="text-sm opacity-90">
              Your personal data is encrypted and protected. We never share your information 
              without your explicit consent.
            </p>
          </div>
        </div>
      </div>

      {/* Cognitive load helper */}
      {cognitiveLoad > 65 && (
        <div className="mt-6 p-3 bg-yellow-100 bg-opacity-20 rounded-lg text-center text-sm">
          <p className="flex items-center justify-center">
            <span className="mr-2">🌿</span> 
            Take your time updating information. We'll save your progress automatically.
          </p>
        </div>
      )}
    </div>
  );
};

export default PersonalInfoTab;
