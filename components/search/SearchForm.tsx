// components/search/SearchForm.tsx
'use client';

import React, {
  useState,
  useEffect,
  useCallback,
  useRef,
} from 'react';
import { useDyslexiaFont } from '@/hooks/accessibility';
import { useCognitiveLoad } from '@/hooks/cognitive';
import { useSpeechInput } from '@/hooks/voice';
import { useSessionMemory } from '@/hooks/session';
import DogsBodLoader from '@/components/DogsBod-i';
import { applyEmotionalStyling } from '@/lib/emotional';
import {
  FiCalendar,
  FiUsers,
  FiMapPin,
  FiSearch,
  FiMic,
  FiX,
} from 'react-icons/fi';

// Local soulprint marker – we don't rely on a missing lib export
const SOULPRINT_SAFE = 'safe';

interface SearchFormProps {
  onSubmit: (formData: any) => void;
  initialValues?: any;
  isLoading?: boolean;
}

interface SearchFormState {
  destination: string;
  checkIn: string;
  checkOut: string;
  travelers: string;
  searchQuery: string;
  advancedOpen: boolean;
  voiceInputActive: boolean;
}

type TextField =
  | 'destination'
  | 'checkIn'
  | 'checkOut'
  | 'travelers'
  | 'searchQuery';

type VoiceTargetField = 'destination' | 'searchQuery';

type FieldErrorKey = TextField | 'checkIn' | 'checkOut' | 'cognitive';

interface ResonanceIndicatorProps {
  level: number;
}

const ResonanceIndicator: React.FC<ResonanceIndicatorProps> = ({ level }) => {
  const safeLevel = Math.max(0, Math.min(100, Math.round(level)));
  const colour =
    safeLevel > 75 ? 'bg-emerald-500' : safeLevel > 40 ? 'bg-amber-400' : 'bg-red-500';

  return (
    <div className="flex items-center gap-2">
      <div className="w-16 h-2 bg-gray-200 rounded-full overflow-hidden">
        <div
          className={`${colour} h-2 transition-all duration-300`}
          style={{ width: `${safeLevel}%` }}
        />
      </div>
      <span className="text-xs text-gray-600">Resonance {safeLevel}%</span>
    </div>
  );
};

const SearchForm: React.FC<SearchFormProps> = ({
  onSubmit,
  initialValues,
  isLoading = false,
}) => {
  const { dyslexiaFontEnabled } = useDyslexiaFont();
  const { cognitiveLoad } = useCognitiveLoad();
  const { transcript, isListening, startListening, stopListening } =
    useSpeechInput();
  const { saveSessionMemory } = useSessionMemory();

  // Derive simple emotional state from cognitive load
  const resonanceLevel = 100 - Math.min(Math.max(cognitiveLoad, 0), 100);
  const emotionalState: 'calm' | 'neutral' | 'anxious' =
    cognitiveLoad > 80 ? 'anxious' : cognitiveLoad > 40 ? 'neutral' : 'calm';

  const [formData, setFormData] = useState<SearchFormState>({
    destination: initialValues?.destination || '',
    checkIn: initialValues?.checkIn || '',
    checkOut: initialValues?.checkOut || '',
    travelers: initialValues?.travelers || '1',
    searchQuery: initialValues?.searchQuery || '',
    advancedOpen: false,
    voiceInputActive: false,
  });

  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<FieldErrorKey, string>>
  >({});
  const [lastVoiceCommand, setLastVoiceCommand] = useState<string | null>(null);

  const [voiceInputField, setVoiceInputField] =
    useState<VoiceTargetField | null>(null);

  // Refs
  const destinationRef = useRef<HTMLInputElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  // Initialise from session storage
  useEffect(() => {
    const savedForm = sessionStorage.getItem('searchFormState');
    if (savedForm) {
      try {
        const parsed = JSON.parse(savedForm);
        setFormData((prev) => ({ ...prev, ...parsed }));
      } catch (e) {
        console.error('Failed to parse search form state', e);
      }
    }
  }, []);

  // Persist key fields to session storage
  useEffect(() => {
    const saveData = {
      destination: formData.destination,
      checkIn: formData.checkIn,
      checkOut: formData.checkOut,
      travelers: formData.travelers,
    };
    sessionStorage.setItem('searchFormState', JSON.stringify(saveData));
  }, [formData.destination, formData.checkIn, formData.checkOut, formData.travelers]);

  // Handle voice transcript → append to field
  useEffect(() => {
    if (!voiceInputField || !transcript) return;

    setFormData((prev) => ({
      ...prev,
      [voiceInputField]: `${prev[voiceInputField]} ${transcript}`.trim(),
    }));

    const label =
      voiceInputField === 'searchQuery' ? 'search' : voiceInputField;
    setLastVoiceCommand(
      `Added to ${label.replace(/([A-Z])/g, ' $1').toLowerCase()}`,
    );
    const timeout = setTimeout(() => setLastVoiceCommand(null), 3000);
    return () => clearTimeout(timeout);
  }, [transcript, voiceInputField]);

  // Typed change handler for text inputs
  const handleChange = useCallback(
    (field: TextField, value: string) => {
      setFormData((prev) => ({ ...prev, [field]: value }));

      if (fieldErrors[field]) {
        setFieldErrors((prev) => {
          const next = { ...prev };
          delete next[field];
          return next;
        });
      }
    },
    [fieldErrors],
  );

  // Start/stop voice input for a specific field
  const startVoiceInput = useCallback(
    (field: VoiceTargetField) => {
      if (isListening) {
        stopListening();
        setVoiceInputField(null);
        return;
      }

      setVoiceInputField(field);
      setFormData((prev) => ({ ...prev, [field]: '' }));
      startListening();
    },
    [isListening, startListening, stopListening],
  );

  // Basic validation
  const validateForm = useCallback(() => {
    const errors: Partial<Record<FieldErrorKey, string>> = {};

    if (!formData.destination && !formData.searchQuery) {
      errors.destination = 'Destination or search term is required';
    }

    if (formData.advancedOpen) {
      if (formData.checkIn && !formData.checkOut) {
        errors.checkOut = 'Check-out date is required';
      }
      if (formData.checkOut && !formData.checkIn) {
        errors.checkIn = 'Check-in date is required';
      }
      if (formData.checkIn && formData.checkOut) {
        const inDate = new Date(formData.checkIn);
        const outDate = new Date(formData.checkOut);
        if (!isNaN(inDate.getTime()) && !isNaN(outDate.getTime())) {
          if (outDate < inDate) {
            errors.checkOut = 'Check-out must be after check-in';
          }
        }
      }
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }, [formData]);

  // Submit handler (with cognitive guard + delay)
  const handleSubmit = useCallback(
    (options: any = {}) => {
      if (cognitiveLoad > 85) {
        setFieldErrors({
          cognitive: 'Please try again when things are calmer.',
        });
        return;
      }

      if (!validateForm()) return;

      const submitDelay = cognitiveLoad > 65 ? 800 : 300;

      setTimeout(() => {
        onSubmit({
          ...formData,
          ...options,
        });
        saveSessionMemory('lastSearch', formData);
      }, submitDelay);
    },
    [formData, cognitiveLoad, onSubmit, validateForm, saveSessionMemory],
  );

  // Reset form
  const handleReset = useCallback(() => {
    setFormData({
      destination: '',
      checkIn: '',
      checkOut: '',
      travelers: '1',
      searchQuery: '',
      advancedOpen: false,
      voiceInputActive: false,
    });
    setFieldErrors({});
    setVoiceInputField(null);
    if (isListening) stopListening();
    sessionStorage.removeItem('searchFormState');
  }, [isListening, stopListening]);

  // Refocus after voice input ends
  useEffect(() => {
    if (!isListening && voiceInputField === 'destination' && destinationRef.current) {
      destinationRef.current.focus();
    }
    if (!isListening && voiceInputField === 'searchQuery' && searchRef.current) {
      searchRef.current.focus();
    }
  }, [isListening, voiceInputField]);

  // Emotional styling
  const containerStyle = applyEmotionalStyling(emotionalState, {
    base: 'p-4 rounded-xl transition-all duration-500',
    resonanceLevel,
  });

  const inputStyle = applyEmotionalStyling(emotionalState, {
    base: 'w-full p-3 rounded-lg border focus:outline-none focus:ring-2 transition-colors duration-300',
    resonanceLevel,
  });

  // Cognitive load thresholds
  const showAdvanced = cognitiveLoad < 75;
  const showTravelers = cognitiveLoad < 80;
  const showVoiceButtons = cognitiveLoad < 85;

  // Skip rendering on extreme overload
  if (cognitiveLoad > 95) {
    return null;
  }

  return (
    <div
      className={`${containerStyle} ${
        dyslexiaFontEnabled ? 'font-dyslexia' : 'font-sans'
      }`}
      data-soulprint={SOULPRINT_SAFE}
    >
      {/* Status header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center">
          <ResonanceIndicator level={resonanceLevel} />
          <h2 className="text-xl ml-3 font-semibold">Find Your Journey</h2>
        </div>
      </div>

      {/* Voice command feedback */}
      {lastVoiceCommand && (
        <div className="mb-3 p-2 rounded-lg bg-green-100 bg-opacity-30 border border-green-200 text-center text-sm">
          {lastVoiceCommand}
        </div>
      )}

      {/* Main search field */}
      <div className="mb-4 relative">
        <label htmlFor="searchQuery" className="block mb-2 font-medium">
          What are you looking for?
        </label>
        <div className="relative">
          <input
            ref={searchRef}
            id="searchQuery"
            type="text"
            value={formData.searchQuery}
            onChange={(e) => handleChange('searchQuery', e.target.value)}
            className={`${inputStyle} ${
              fieldErrors.destination ? 'border-red-300' : 'border-gray-300'
            } focus:ring-blue-300 focus:ring-opacity-50 pl-10`}
            placeholder="Beaches, mountains, city breaks..."
            aria-invalid={!!fieldErrors.destination}
            aria-describedby={
              fieldErrors.destination ? 'destination-error' : undefined
            }
            disabled={cognitiveLoad > 85}
          />
          <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
          {showVoiceButtons && (
            <button
              type="button"
              onClick={() => startVoiceInput('searchQuery')}
              className={`absolute right-3 top-1/2 transform -translate-y-1/2 p-1 rounded-full ${
                isListening && voiceInputField === 'searchQuery'
                  ? 'text-red-500 bg-red-100 animate-pulse'
                  : 'text-gray-600 hover:bg-gray-100'
              } transition-colors duration-300`}
              aria-label={isListening ? 'Stop voice input' : 'Start voice input'}
              disabled={cognitiveLoad > 85}
            >
              <FiMic />
            </button>
          )}
        </div>
      </div>

      {/* Destination field */}
      <div className="mb-4 relative">
        <label htmlFor="destination" className="block mb-2 font-medium">
          Destination
        </label>
        <div className="relative">
          <input
            ref={destinationRef}
            id="destination"
            type="text"
            value={formData.destination}
            onChange={(e) => handleChange('destination', e.target.value)}
            className={`${inputStyle} ${
              fieldErrors.destination ? 'border-red-300' : 'border-gray-300'
            } focus:ring-blue-300 focus:ring-opacity-50 pl-10`}
            placeholder="Where do you want to go?"
            aria-invalid={!!fieldErrors.destination}
            aria-describedby={
              fieldErrors.destination ? 'destination-error' : undefined
            }
            disabled={cognitiveLoad > 85}
          />
          <FiMapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
          {showVoiceButtons && (
            <button
              type="button"
              onClick={() => startVoiceInput('destination')}
              className={`absolute right-3 top-1/2 transform -translate-y-1/2 p-1 rounded-full ${
                isListening && voiceInputField === 'destination'
                  ? 'text-red-500 bg-red-100 animate-pulse'
                  : 'text-gray-600 hover:bg-gray-100'
              } transition-colors duration-300`}
              aria-label={isListening ? 'Stop voice input' : 'Start voice input'}
              disabled={cognitiveLoad > 85}
            >
              <FiMic />
            </button>
          )}
        </div>
        {fieldErrors.destination && (
          <p id="destination-error" className="mt-1 text-red-500 text-sm">
            {fieldErrors.destination}
          </p>
        )}
      </div>

      {/* Travelers field */}
      {showTravelers && (
        <div className="mb-4">
          <label htmlFor="travelers" className="block mb-2 font-medium">
            Travellers
          </label>
          <div className="relative">
            <select
              id="travelers"
              value={formData.travelers}
              onChange={(e) => handleChange('travelers', e.target.value)}
              className={`${inputStyle} border-gray-300 focus:ring-blue-300 focus:ring-opacity-50`}
              disabled={cognitiveLoad > 85}
            >
              {[1, 2, 3, 4, 5, 6].map((num) => (
                <option key={num} value={num.toString()}>
                  {num} {num === 1 ? 'Traveller' : 'Travellers'}
                </option>
              ))}
            </select>
            <FiUsers className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none" />
          </div>
        </div>
      )}

      {/* Advanced options */}
      {showAdvanced && (
        <div className="mb-4">
          <button
            type="button"
            onClick={() =>
              setFormData((prev) => ({
                ...prev,
                advancedOpen: !prev.advancedOpen,
              }))
            }
            className="flex items-center text-blue-600 hover:text-blue-800 transition-colors duration-300 focus:outline-none"
            disabled={cognitiveLoad > 85}
          >
            <FiCalendar className="mr-2" />
            {formData.advancedOpen ? 'Hide dates' : 'Add travel dates'}
          </button>

          {formData.advancedOpen && (
            <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="checkIn" className="block mb-2 text-sm">
                  Check-in
                </label>
                <input
                  type="date"
                  id="checkIn"
                  value={formData.checkIn}
                  onChange={(e) => handleChange('checkIn', e.target.value)}
                  className={`${inputStyle} ${
                    fieldErrors.checkIn ? 'border-red-300' : 'border-gray-300'
                  } focus:ring-blue-300 focus:ring-opacity-50`}
                  min={new Date().toISOString().split('T')[0]}
                  aria-invalid={!!fieldErrors.checkIn}
                  aria-describedby={
                    fieldErrors.checkIn ? 'checkin-error' : undefined
                  }
                  disabled={cognitiveLoad > 85}
                />
                {fieldErrors.checkIn && (
                  <p id="checkin-error" className="mt-1 text-red-500 text-sm">
                    {fieldErrors.checkIn}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="checkOut" className="block mb-2 text-sm">
                  Check-out
                </label>
                <input
                  type="date"
                  id="checkOut"
                  value={formData.checkOut}
                  onChange={(e) => handleChange('checkOut', e.target.value)}
                  className={`${inputStyle} ${
                    fieldErrors.checkOut ? 'border-red-300' : 'border-gray-300'
                  } focus:ring-blue-300 focus:ring-opacity-50`}
                  min={
                    formData.checkIn || new Date().toISOString().split('T')[0]
                  }
                  aria-invalid={!!fieldErrors.checkOut}
                  aria-describedby={
                    fieldErrors.checkOut ? 'checkout-error' : undefined
                  }
                  disabled={cognitiveLoad > 85}
                />
                {fieldErrors.checkOut && (
                  <p id="checkout-error" className="mt-1 text-red-500 text-sm">
                    {fieldErrors.checkOut}
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Cognitive error */}
      {fieldErrors.cognitive && (
        <div className="mb-4 p-3 rounded-lg bg-red-100 bg-opacity-20 border border-red-200">
          <div className="flex items-center">
            <span className="text-xl mr-2" aria-hidden="true">
              ⚠️
            </span>
            <p>{fieldErrors.cognitive}</p>
          </div>
        </div>
      )}

      {/* Action buttons */}
      <div className="flex flex-wrap gap-3 mt-6">
        <button
          type="button"
          onClick={() => handleSubmit()}
          className={`flex-1 py-3 px-6 rounded-lg flex items-center justify-center transition-all duration-300 focus:outline-none focus:ring-2
            ${
              isLoading || cognitiveLoad > 85
                ? 'bg-blue-100 bg-opacity-50'
                : 'bg-blue-600 text-white hover:bg-blue-700'
            }
            focus:ring-blue-300 focus:ring-opacity-50 min-w-[120px]`}
          aria-label="Search for travel options"
          disabled={isLoading || cognitiveLoad > 85}
        >
          {isLoading ? (
            <>
              {/* removed size prop – DogsBodLoader doesn’t accept it in canon */}
              <DogsBodLoader />
              <span className="ml-2">Searching...</span>
            </>
          ) : (
            <>
              <FiSearch className="mr-2" />
              Search
            </>
          )}
        </button>

        <button
          type="button"
          onClick={handleReset}
          className="py-3 px-4 rounded-lg bg-gray-100 bg-opacity-70 hover:bg-opacity-90 transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-gray-300 focus:ring-opacity-50 flex items-center"
          aria-label="Reset search form"
          disabled={isLoading || cognitiveLoad > 85}
        >
          <FiX className="mr-1" />
          Clear
        </button>
      </div>

      {/* Cognitive load helper */}
      {cognitiveLoad > 65 && (
        <div className="mt-4 p-3 bg-yellow-100 bg-opacity-20 rounded-lg text-center text-sm">
          <p className="flex items-center justify-center">
            <span className="mr-2">🌿</span>
            Take your time planning. We&apos;ll remember your search.
          </p>
        </div>
      )}

      {/* Voice input overlay */}
      {isListening && voiceInputField && (
        <div className="fixed inset-0 bg-black bg-opacity-20 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 max-w-md w-full mx-4">
            <div className="text-center">
              <div className="w-16 h-16 bg-red-500 rounded-full flex items-center justify-center mx-auto mb-4 animate-pulse">
                <FiMic className="text-white text-2xl" />
              </div>
              <h3 className="text-xl font-medium mb-2">Listening...</h3>
              <p className="mb-4 opacity-90">
                Speak your {voiceInputField === 'searchQuery' ? 'search' : 'destination'} now
              </p>
              <p className="bg-gray-100 rounded-lg p-3 min-h-[44px]">
                {transcript || 'Waiting for input...'}
              </p>
              <button
                onClick={stopListening}
                className="mt-4 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
              >
                Stop Listening
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SearchForm;
