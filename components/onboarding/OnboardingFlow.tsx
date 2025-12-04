// components/onboarding/OnboardingFlow.tsx
import React, { useState, useEffect, useContext, useCallback } from 'react';
import { VoiceContext } from '@/context/VoiceContext';
import { useDyslexiaFont } from '@/hooks/accessibility/useDyslexiaFont';
import { useCognitiveLoad } from '@/hooks/cognitive/useCognitiveLoad';
import GentleTitle from '../ui/GentleTitle';
import ResonanceIndicator from '../ui/ResonanceIndicator';
import { useSessionMemory } from '@/hooks/useSessionMemory';
import VoiceHelpOverlay from './VoiceHelpOverlay';
import { useSoulprintContinuity } from '@/hooks/soulprint/useSoulprintContinuity';
import { useRouter } from 'next/navigation';
import { useEmotionalResonance } from '@/hooks/emotional/useEmotionalResonance';

// Local cn helper – avoids relying on missing export from @/lib/utils
function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ');
}

// Onboarding steps
const STEPS = [
  {
    id: 'welcome',
    title: 'Welcome Aboard',
    description: 'Let us guide you through setting up your gentle travel companion',
    icon: '👋',
  },
  {
    id: 'voice',
    title: 'Your Voice Preference',
    description: 'How would you like to interact?',
    icon: '🎤',
  },
  {
    id: 'accessibility',
    title: 'Comfort Settings',
    description: 'Adjust to your sensory preferences',
    icon: '🎚️',
  },
  {
    id: 'resonance',
    title: 'Emotional Calibration',
    description: 'Help us understand your comfort zones',
    icon: '🧠',
  },
  {
    id: 'interests',
    title: 'Travel Preferences',
    description: 'What journeys resonate with you?',
    icon: '🌍',
  },
  {
    id: 'complete',
    title: 'Setup Complete',
    description: 'Your gentle travel companion is ready',
    icon: '🎉',
  },
];

const DEFAULT_FORM_DATA = {
  voicePreference: 'voice-first' as 'voice-first' | 'text-first' | 'hybrid',
  dyslexiaMode: false,
  reduceMotion: false,
  calmMode: true,
  travelInterests: [] as string[],
  emotionalThreshold: 70,
  resonanceProfile: 'balanced' as 'balanced' | 'adventurous' | 'calm',
};

interface OnboardingMemory {
  formData: typeof DEFAULT_FORM_DATA;
  step: number;
  onboardingComplete?: boolean;
  userPreferences?: typeof DEFAULT_FORM_DATA;
}

const OnboardingFlow: React.FC = () => {
  const [currentStep, setCurrentStep] = useState(0);
  const [formData, setFormData] = useState<typeof DEFAULT_FORM_DATA>(
    DEFAULT_FORM_DATA,
  );
  const [isProcessing, setIsProcessing] = useState(false);
  const [showVoiceHelp, setShowVoiceHelp] = useState(false);

  // Canonical emotional resonance
  const { emotionalState, resonanceLevel } = useEmotionalResonance();

  // Voice context – safe access to avoid TS property errors
  const voice = useContext(VoiceContext);
  const isVoiceActive = voice?.isListening ?? false;
  const registerVoiceCommand =
    voice?.registerVoiceCommand ?? (() => undefined);
  const unregisterVoiceCommand =
    voice?.unregisterVoiceCommand ?? (() => undefined);

  const { isDyslexic, toggleDyslexiaFont } = useDyslexiaFont();
  const { cognitiveLoadLevel, setCalmMode } = useCognitiveLoad();
  const { soulprint } = useSoulprintContinuity();
  const router = useRouter();

  // Session memory – this hook actually requires (key, defaultValue)
  const { memory, storeMemory } = useSessionMemory<OnboardingMemory>(
    'onboarding',
    {
      formData: DEFAULT_FORM_DATA,
      step: 0,
    },
  );

  // Apply resonance-based styling (using emotionalState + resonanceLevel)
  const getResonanceStyle = useCallback(() => {
    const phase = emotionalState || 'calm';
    const intensity =
      typeof resonanceLevel === 'number' && Number.isFinite(resonanceLevel)
        ? resonanceLevel
        : 0.5;

    const baseColors: Record<string, string> = {
      calm: 'rgba(200, 230, 255, 0.92)',
      content: 'rgba(220, 255, 220, 0.92)',
      uplifted: 'rgba(255, 245, 200, 0.92)',
      intense: 'rgba(255, 220, 180, 0.92)',
      turbulent: 'rgba(255, 200, 200, 0.92)',
    };

    const backgroundColor =
      baseColors[phase] ?? 'rgba(200, 230, 255, 0.92)';

    return {
      backgroundColor,
      borderColor: `rgba(100, 100, 100, ${0.1 + intensity * 0.2})`,
      boxShadow: `0 4px 20px rgba(0, 0, 0, ${0.05 + intensity * 0.05})`,
    };
  }, [emotionalState, resonanceLevel]);

  // Load saved progress from session memory
  useEffect(() => {
    if (!memory) return;
    const stored = memory as OnboardingMemory;
    if (stored.formData) {
      setFormData(stored.formData);
    }
    if (typeof stored.step === 'number') {
      setCurrentStep(stored.step);
    }
  }, [memory]);

  // Save progress into session memory
  useEffect(() => {
    const payload: OnboardingMemory = {
      formData,
      step: currentStep,
    };
    storeMemory(payload);
  }, [formData, currentStep, storeMemory]);

  // Apply accessibility settings
  useEffect(() => {
    // Sync dyslexia font with current preference
    if (formData.dyslexiaMode !== isDyslexic) {
      toggleDyslexiaFont();
    }

    setCalmMode(formData.calmMode);

    if (formData.reduceMotion) {
      document.documentElement.style.setProperty(
        '--animation-duration',
        '0.01s',
      );
    } else {
      document.documentElement.style.removeProperty('--animation-duration');
    }
  }, [formData, isDyslexic, toggleDyslexiaFont, setCalmMode]);

  // Register voice commands
  useEffect(() => {
    if (!isVoiceActive) return;

    const commands: Record<string, (...args: any[]) => void> = {
      'next step': () => handleNext(),
      'previous step': () => handleBack(),
      'skip onboarding': () => handleComplete(),
      'toggle voice help': () => setShowVoiceHelp((prev) => !prev),
      'set voice preference': (pref: string) => {
        if (['voice-first', 'text-first', 'hybrid'].includes(pref)) {
          handleInputChange('voicePreference', pref as any);
        }
      },
    };

    Object.entries(commands).forEach(([command, action]) => {
      registerVoiceCommand(command, action);
    });

    return () => {
      Object.keys(commands).forEach((command) => {
        unregisterVoiceCommand(command);
      });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isVoiceActive, registerVoiceCommand, unregisterVoiceCommand, formData]);

  // Handle form input changes
  const handleInputChange = (field: string, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    // voicePreference is now purely local + session memory;
    // no call into VoiceContext (no setVoicePreference on context).
  };

  // Handle interest toggle
  const toggleInterest = (interest: string) => {
    setFormData((prev) => {
      const interests = prev.travelInterests.includes(interest)
        ? prev.travelInterests.filter((i) => i !== interest)
        : [...prev.travelInterests, interest];

      return { ...prev, travelInterests: interests };
    });
  };

  // Navigation handlers
  const handleNext = () => {
    if (currentStep < STEPS.length - 1) {
      setCurrentStep((prev) => prev + 1);
    } else {
      handleComplete();
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep((prev) => prev - 1);
    }
  };

  const handleComplete = useCallback(async () => {
    if (isProcessing) return;

    setIsProcessing(true);

    try {
      // Simulate API call to save preferences
      await new Promise((resolve) => setTimeout(resolve, 1200));

      // Store final preferences in memory
      const payload: OnboardingMemory = {
        formData,
        step: STEPS.length - 1,
        onboardingComplete: true,
        userPreferences: formData,
      };
      await storeMemory(payload);

      // Navigate to home page
      router.push('/');
    } catch (error) {
      console.error('Error completing onboarding:', error);
    } finally {
      setIsProcessing(false);
    }
  }, [formData, isProcessing, router, storeMemory]);

  // Cognitive load protection
  const isSimplified = cognitiveLoadLevel > 70;
  const stepConfig = STEPS[currentStep];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gradient-to-br from-blue-50 to-teal-50"
      aria-live="polite"
      aria-label="Onboarding flow"
    >
      {/* Voice help overlay */}
      {showVoiceHelp && (
        <VoiceHelpOverlay onClose={() => setShowVoiceHelp(false)} />
      )}

      {/* Main card */}
      <div
        className={cn(
          'w-full max-w-2xl rounded-2xl overflow-hidden',
          'flex flex-col md:flex-row shadow-xl transform transition-all duration-500',
          'max-h-[90vh]',
        )}
        style={getResonanceStyle()}
      >
        {/* Progress sidebar */}
        <div
          className={cn(
            'w-full md:w-1/3 p-6 space-y-6',
            'bg-white bg-opacity-30 backdrop-blur-sm',
          )}
        >
          <div className="flex items-center space-x-3">
            <ResonanceIndicator />
            <h1
              className={cn(
                'text-2xl font-semibold',
                formData.dyslexiaMode ? 'font-opendyslexic' : 'font-sans',
              )}
            >
              Gentle Setup
            </h1>
          </div>

          <div className="space-y-1">
            {STEPS.map((step, index) => (
              <div
                key={step.id}
                className={cn(
                  'p-3 rounded-lg flex items-center space-x-3 cursor-pointer transition-all',
                  'hover:bg-white hover:bg-opacity-50',
                  currentStep === index
                    ? 'bg-white bg-opacity-70 shadow-inner'
                    : '',
                )}
                onClick={() => setCurrentStep(index)}
                aria-label={`Go to ${step.title} step`}
              >
                <span
                  className={cn(
                    'w-8 h-8 rounded-full flex items-center justify-center',
                    currentStep === index
                      ? 'bg-blue-500 text-white'
                      : 'bg-white bg-opacity-60',
                  )}
                  aria-hidden="true"
                >
                  {step.icon}
                </span>
                <div>
                  <h3
                    className={cn(
                      'font-medium',
                      formData.dyslexiaMode
                        ? 'font-opendyslexic'
                        : 'font-sans',
                    )}
                  >
                    {step.title}
                  </h3>
                  <p
                    className={cn(
                      'text-xs opacity-80 line-clamp-1',
                      formData.dyslexiaMode
                        ? 'font-opendyslexic'
                        : 'font-sans',
                    )}
                  >
                    {step.description}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="pt-4">
            <div className="flex justify-between text-sm mb-1">
              <span
                className={
                  formData.dyslexiaMode ? 'font-opendyslexic' : 'font-sans'
                }
              >
                Progress
              </span>
              <span
                className={
                  formData.dyslexiaMode ? 'font-opendyslexic' : 'font-sans'
                }
              >
                {Math.round((currentStep / (STEPS.length - 1)) * 100)}%
              </span>
            </div>
            <div className="w-full bg-gray-200 bg-opacity-50 rounded-full h-2">
              <div
                className="bg-blue-500 h-2 rounded-full transition-all duration-500"
                style={{
                  width: `${(currentStep / (STEPS.length - 1)) * 100}%`,
                }}
                aria-valuenow={Math.round(
                  (currentStep / (STEPS.length - 1)) * 100,
                )}
                aria-valuemin={0}
                aria-valuemax={100}
                role="progressbar"
              />
            </div>
          </div>

          <div className="text-xs opacity-70 pt-4">
            <p
              className={
                formData.dyslexiaMode ? 'font-opendyslexic' : 'font-sans'
              }
            >
              Soulprint ID: {soulprint?.slice(0, 8)}
            </p>
            <p
              className={
                formData.dyslexiaMode ? 'font-opendyslexic' : 'font-sans'
              }
            >
              Cognitive Load: {cognitiveLoadLevel}%
            </p>
          </div>
        </div>

        {/* Content area */}
        <div className="flex-1 p-6 overflow-y-auto">
          <div className="mb-6">
            <div className="flex justify-between items-start">
              <div>
                <GentleTitle className="text-2xl mb-2">
                  {stepConfig.title}
                </GentleTitle>
                <p
                  className={cn(
                    'opacity-80 max-w-md',
                    formData.dyslexiaMode
                      ? 'font-opendyslexic'
                      : 'font-sans',
                  )}
                >
                  {stepConfig.description}
                </p>
              </div>
              <button
                onClick={() => setShowVoiceHelp(true)}
                className={cn(
                  'p-2 rounded-full transition-all',
                  'bg-white bg-opacity-60 hover:bg-opacity-80 focus:outline-none focus:ring-2 focus:ring-blue-300',
                  'transform hover:scale-105',
                )}
                aria-label="Voice help"
              >
                🎤
              </button>
            </div>
          </div>

          {/* Step content */}
          <div className="py-4">
            {stepConfig.id === 'welcome' && (
              <div className="space-y-6">
                <div className="bg-white bg-opacity-60 p-6 rounded-2xl">
                  <p
                    className={cn(
                      'mb-4',
                      formData.dyslexiaMode
                        ? 'font-opendyslexic'
                        : 'font-sans',
                    )}
                  >
                    We'll guide you through a gentle setup to personalize your
                    travel companion. This should take about 3 minutes.
                  </p>
                  <p
                    className={cn(
                      'opacity-80',
                      formData.dyslexiaMode
                        ? 'font-opendyslexic'
                        : 'font-sans',
                    )}
                  >
                    You can pause anytime, and we'll remember where you left
                    off.
                  </p>
                </div>
                <div className="flex items-center space-x-4 bg-blue-50 p-4 rounded-2xl">
                  <div className="text-4xl">💡</div>
                  <p
                    className={cn(
                      'opacity-90',
                      formData.dyslexiaMode
                        ? 'font-opendyslexic'
                        : 'font-sans',
                    )}
                  >
                    Use voice commands like &quot;next step&quot; or &quot;go
                    back&quot; throughout the setup
                  </p>
                </div>
              </div>
            )}

            {stepConfig.id === 'voice' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {[
                    {
                      id: 'voice-first',
                      label: 'Voice First',
                      icon: '🎤',
                      description:
                        'Primarily use voice with text support',
                    },
                    {
                      id: 'text-first',
                      label: 'Text First',
                      icon: '⌨️',
                      description:
                        'Primarily use text with voice available',
                    },
                    {
                      id: 'hybrid',
                      label: 'Hybrid',
                      icon: '🤝',
                      description:
                        'Switch seamlessly between voice and text',
                    },
                  ].map((option) => (
                    <div
                      key={option.id}
                      className={cn(
                        'p-4 rounded-2xl border-2 cursor-pointer transition-all',
                        'flex flex-col items-center text-center',
                        'hover:shadow-md',
                        formData.voicePreference === option.id
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-gray-200 bg-white bg-opacity-60',
                      )}
                      onClick={() =>
                        handleInputChange('voicePreference', option.id)
                      }
                      aria-label={`Select ${option.label} voice preference`}
                    >
                      <span
                        className="text-3xl mb-2"
                        aria-hidden="true"
                      >
                        {option.icon}
                      </span>
                      <h3
                        className={cn(
                          'font-semibold mb-1',
                          formData.dyslexiaMode
                            ? 'font-opendyslexic'
                            : 'font-sans',
                        )}
                      >
                        {option.label}
                      </h3>
                      <p
                        className={cn(
                          'text-sm opacity-80',
                          formData.dyslexiaMode
                            ? 'font-opendyslexic'
                            : 'font-sans',
                        )}
                      >
                        {option.description}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="bg-yellow-50 p-4 rounded-2xl">
                  <p
                    className={cn(
                      'opacity-90',
                      formData.dyslexiaMode
                        ? 'font-opendyslexic'
                        : 'font-sans',
                    )}
                  >
                    You can always change this later in your accessibility
                    settings
                  </p>
                </div>
              </div>
            )}

            {stepConfig.id === 'accessibility' && (
              <div className="space-y-6">
                <div className="space-y-4">
                  {[
                    {
                      id: 'dyslexiaMode',
                      label: 'Dyslexia-Friendly Font',
                      description:
                        'Use OpenDyslexic font for better readability',
                    },
                    {
                      id: 'reduceMotion',
                      label: 'Reduce Motion',
                      description:
                        'Minimize animations and transitions',
                    },
                    {
                      id: 'calmMode',
                      label: 'Calm Mode',
                      description:
                        'Simplify interfaces and reduce visual clutter',
                    },
                  ].map((setting) => (
                    <div
                      key={setting.id}
                      className={cn(
                        'p-4 rounded-2xl flex items-center justify-between',
                        'bg-white bg-opacity-60',
                      )}
                    >
                      <div>
                        <h3
                          className={cn(
                            'font-semibold',
                            formData.dyslexiaMode
                              ? 'font-opendyslexic'
                              : 'font-sans',
                          )}
                        >
                          {setting.label}
                        </h3>
                        <p
                          className={cn(
                            'text-sm opacity-80',
                            formData.dyslexiaMode
                              ? 'font-opendyslexic'
                              : 'font-sans',
                          )}
                        >
                          {setting.description}
                        </p>
                      </div>
                      <button
                        onClick={() =>
                          handleInputChange(
                            setting.id,
                            !formData[
                              setting.id as keyof typeof formData
                            ],
                          )
                        }
                        className={cn(
                          'w-12 h-6 rounded-full p-1 transition-all',
                          'flex items-center',
                          formData[
                            setting.id as keyof typeof formData
                          ]
                            ? 'bg-blue-500 justify-end'
                            : 'bg-gray-300 justify-start',
                        )}
                        aria-label={`Toggle ${setting.label}`}
                      >
                        <div className="bg-white w-4 h-4 rounded-full" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {stepConfig.id === 'resonance' && (
              <div className="space-y-8">
                <div className="space-y-4">
                  <h3
                    className={cn(
                      'font-semibold',
                      formData.dyslexiaMode
                        ? 'font-opendyslexic'
                        : 'font-sans',
                    )}
                  >
                    Emotional Threshold
                  </h3>
                  <p
                    className={cn(
                      'opacity-80 mb-4',
                      formData.dyslexiaMode
                        ? 'font-opendyslexic'
                        : 'font-sans',
                    )}
                  >
                    When your cognitive load reaches this level, we'll
                    simplify the interface
                  </p>

                  <div className="px-4 py-6 bg-white bg-opacity-60 rounded-2xl">
                    <input
                      type="range"
                      min="40"
                      max="90"
                      value={formData.emotionalThreshold}
                      onChange={(e) =>
                        handleInputChange(
                          'emotionalThreshold',
                          parseInt(e.target.value, 10),
                        )
                      }
                      className="w-full"
                      aria-label="Emotional threshold slider"
                    />
                    <div className="flex justify-between mt-2">
                      <span
                        className={
                          formData.dyslexiaMode
                            ? 'font-opendyslexic'
                            : 'font-sans'
                        }
                      >
                        Low Sensitivity
                      </span>
                      <span
                        className={cn(
                          'font-semibold',
                          formData.dyslexiaMode
                            ? 'font-opendyslexic'
                            : 'font-sans',
                        )}
                      >
                        {formData.emotionalThreshold}%
                      </span>
                      <span
                        className={
                          formData.dyslexiaMode
                            ? 'font-opendyslexic'
                            : 'font-sans'
                        }
                      >
                        High Sensitivity
                      </span>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <h3
                    className={cn(
                      'font-semibold',
                      formData.dyslexiaMode
                        ? 'font-opendyslexic'
                        : 'font-sans',
                    )}
                  >
                    Resonance Profile
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {[
                      {
                        id: 'balanced',
                        label: 'Balanced',
                        icon: '⚖️',
                        description:
                          'Mix of calm and engaging experiences',
                      },
                      {
                        id: 'calm',
                        label: 'Calm Focused',
                        icon: '🧘',
                        description:
                          'Prioritize tranquility and low stimulation',
                      },
                      {
                        id: 'adventurous',
                        label: 'Adventurous',
                        icon: '🏔️',
                        description:
                          'More dynamic and engaging experiences',
                      },
                    ].map((profile) => (
                      <div
                        key={profile.id}
                        className={cn(
                          'p-4 rounded-2xl border-2 cursor-pointer transition-all',
                          'flex flex-col items-center text-center',
                          'hover:shadow-md',
                          formData.resonanceProfile === profile.id
                            ? 'border-blue-500 bg-blue-50'
                            : 'border-gray-200 bg-white bg-opacity-60',
                        )}
                        onClick={() =>
                          handleInputChange(
                            'resonanceProfile',
                            profile.id as any,
                          )
                        }
                        aria-label={`Select ${profile.label} resonance profile`}
                      >
                        <span
                          className="text-3xl mb-2"
                          aria-hidden="true"
                        >
                          {profile.icon}
                        </span>
                        <h3
                          className={cn(
                            'font-semibold mb-1',
                            formData.dyslexiaMode
                              ? 'font-opendyslexic'
                              : 'font-sans',
                          )}
                        >
                          {profile.label}
                        </h3>
                        <p
                          className={cn(
                            'text-sm opacity-80',
                            formData.dyslexiaMode
                              ? 'font-opendyslexic'
                              : 'font-sans',
                          )}
                        >
                          {profile.description}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {stepConfig.id === 'interests' && (
              <div className="space-y-6">
                <p
                  className={cn(
                    'opacity-80 mb-4',
                    formData.dyslexiaMode
                      ? 'font-opendyslexic'
                      : 'font-sans',
                  )}
                >
                  Select the types of journeys that interest you (select
                  any that resonate)
                </p>

                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {[
                    'Beach Relaxation',
                    'Mountain Adventures',
                    'Cultural Exploration',
                    'Food & Culinary',
                    'Wellness Retreats',
                    'Urban Exploration',
                    'Nature & Wildlife',
                    'Historical Journeys',
                    'Art & Architecture',
                    'Road Trips',
                    'Sustainable Travel',
                    'Luxury Getaways',
                  ].map((interest) => (
                    <button
                      key={interest}
                      className={cn(
                        'p-3 rounded-xl border-2 transition-all',
                        'text-center',
                        formData.travelInterests.includes(interest)
                          ? 'border-blue-500 bg-blue-100'
                          : 'border-gray-200 bg-white bg-opacity-60 hover:bg-blue-50',
                        formData.dyslexiaMode
                          ? 'font-opendyslexic'
                          : 'font-sans',
                      )}
                      onClick={() => toggleInterest(interest)}
                      aria-pressed={formData.travelInterests.includes(
                        interest,
                      )}
                    >
                      {interest}
                    </button>
                  ))}
                </div>

                <div className="bg-blue-50 p-4 rounded-2xl mt-4">
                  <p
                    className={cn(
                      'opacity-90',
                      formData.dyslexiaMode
                        ? 'font-opendyslexic'
                        : 'font-sans',
                    )}
                  >
                    This helps us suggest journeys that match your
                    preferences. You can always update this later.
                  </p>
                </div>
              </div>
            )}

            {stepConfig.id === 'complete' && (
              <div className="text-center py-8">
                <div className="text-6xl mb-6" aria-hidden="true">
                  🎉
                </div>
                <GentleTitle className="text-3xl mb-4">
                  Your Gentle Travel Companion is Ready
                </GentleTitle>
                <p
                  className={cn(
                    'mb-6 max-w-md mx-auto',
                    formData.dyslexiaMode
                      ? 'font-opendyslexic'
                      : 'font-sans',
                  )}
                >
                  We've personalized your experience based on your
                  preferences. You can adjust any setting at any time.
                </p>
                <div className="bg-white bg-opacity-60 p-6 rounded-2xl max-w-md mx-auto">
                  <h3
                    className={cn(
                      'font-semibold mb-3',
                      formData.dyslexiaMode
                        ? 'font-opendyslexic'
                        : 'font-sans',
                    )}
                  >
                    Quick Tip
                  </h3>
                  <p
                    className={cn(
                      'opacity-80',
                      formData.dyslexiaMode
                        ? 'font-opendyslexic'
                        : 'font-sans',
                    )}
                  >
                    Try saying &quot;help me plan a trip&quot; to start
                    exploring with your voice companion
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Navigation */}
          <div className="flex justify-between pt-6 border-t border-gray-200 mt-4">
            <button
              onClick={handleBack}
              disabled={currentStep === 0}
              className={cn(
                'px-6 py-3 rounded-lg transition-all',
                'flex items-center',
                'bg-gray-100 hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-gray-300',
                'disabled:opacity-50 disabled:cursor-not-allowed',
                formData.dyslexiaMode
                  ? 'font-opendyslexic font-semibold'
                  : 'font-sans font-medium',
              )}
              aria-label="Previous step"
            >
              ← Back
            </button>

            <div className="flex items-center space-x-3">
              {currentStep < STEPS.length - 1 && (
                <button
                  onClick={() => handleComplete()}
                  className={cn(
                    'px-6 py-3 rounded-lg transition-all',
                    'bg-gray-100 hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-gray-300',
                    formData.dyslexiaMode
                      ? 'font-opendyslexic'
                      : 'font-sans',
                  )}
                  aria-label="Skip onboarding"
                >
                  Skip Setup
                </button>
              )}

              <button
                onClick={handleNext}
                disabled={isProcessing}
                className={cn(
                  'px-6 py-3 rounded-lg transition-all',
                  'flex items-center',
                  'bg-blue-500 text-white hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-300',
                  'disabled:opacity-70 disabled:cursor-not-allowed',
                  formData.dyslexiaMode
                    ? 'font-opendyslexic font-semibold'
                    : 'font-sans font-medium',
                )}
                aria-label={
                  currentStep === STEPS.length - 1
                    ? 'Complete setup'
                    : 'Next step'
                }
              >
                {isProcessing ? (
                  <>
                    <span className="animate-spin mr-2">🌀</span>
                    {currentStep === STEPS.length - 1
                      ? 'Completing...'
                      : 'Continuing...'}
                  </>
                ) : currentStep === STEPS.length - 1 ? (
                  'Start Journey'
                ) : (
                  'Continue →'
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Cognitive load notice */}
      {isSimplified && (
        <div className="fixed bottom-4 left-1/2 transform -translate-x-1/2 bg-white bg-opacity-80 px-4 py-2 rounded-full text-sm shadow-lg">
          <p
            className={
              formData.dyslexiaMode ? 'font-opendyslexic' : 'font-sans'
            }
          >
            Simplified view due to cognitive load
          </p>
        </div>
      )}
    </div>
  );
};

export default OnboardingFlow;
