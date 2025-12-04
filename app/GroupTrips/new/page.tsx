'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';

import { useEmotionalResonance } from '@/hooks/emotional/useEmotionalResonance';
import { useVoiceProcessing } from '@/hooks/voice/useVoiceProcessing';
import { useCognitiveLoad } from '@/hooks/cognitive/useCognitiveLoad';

import CalmSection from '@/components/ui/CalmSection';
import EmotionalCard from '@/components/ui/EmotionalCard';
import GentleTitle from '@/components/ui/GentleTitle';
import ResonanceIndicator from '@/components/ui/ResonanceIndicator';

import VoiceStatus from '@/components/voice/VoiceStatus';
import HealMonitor from '@/components/He@l/HealMonitor';
import DogsBodLoader from '@/components/DogsBod-i/DogsBodLoader';

import { applyDyslexiaStyles } from '@/lib/accessibility/applyDyslexiaStyles';
import { Whisper } from '@/lib/voice/whisper';
import { emotionalTruncate } from '@/utils/emotionalTruncate';

import './group-trips.css';

// -----------------------------------------------------------------------------
// Local constants & helpers
// -----------------------------------------------------------------------------

const FORM_STEPS = [
  { title: 'Basic Details', key: 'basic' },
  { title: 'Group & Sensory', key: 'group' },
  { title: 'Accessibility', key: 'accessibility' },
  { title: 'Review', key: 'review' },
];

const ACCESSIBILITY_FEATURES = [
  'Quiet hours',
  'Sensory rooms',
  'Structured itinerary',
  'Neurodiverse-trained guides',
  'Low-stimulus transportation',
  'Flexible participation',
  'Quiet paths/routes',
  'Sensory-adjusted meals',
  'Visual schedules',
  'Communication cards',
  'Noise-canceling equipment',
  'Private accommodations',
  'Stimulus-controlled spaces',
  'Dark-sky compliant lighting',
  'Flexible sleep schedules',
];

const COGNITIVE_LOAD_LIMIT = 100;

// Safe wrapper for Whisper
const whisperEvent = (event: string, tone?: string) => {
  try {
    (Whisper as unknown as (e: string, t?: string) => void)(event, tone);
  } catch {}
};

// Local helper to replace neurodiverseTime()
const computeAdaptiveTimeWindow = (
  timestamp: number,
  minMs: number,
  maxMs: number,
) => {
  const span = maxMs - minMs;
  const mid = minMs + span * 0.5;
  const seconds = Math.max(1, Math.round(mid / 1000));
  const timePart = new Date(timestamp).toLocaleTimeString();
  return `${timePart} · adaptive window ~${seconds}s`;
};

// Stepper
type GentleStepperProps = {
  steps: string[];
  currentStep: number;
  onStepClick?: (index: number) => void;
};

const GentleStepper = ({
  steps,
  currentStep,
  onStepClick,
}: GentleStepperProps) => {
  return (
    <div className="gentle-stepper" aria-label="Form steps">
      {steps.map((step, index) => {
        const isCompleted = index < currentStep;
        const isActive = index === currentStep;

        return (
          <button
            key={step}
            type="button"
            className={[
              'gentle-stepper-step',
              isCompleted ? 'completed' : '',
              isActive ? 'active' : '',
            ]
              .filter(Boolean)
              .join(' ')}
            onClick={() => onStepClick && onStepClick(index)}
          >
            <span className="gentle-stepper-dot" />
            <span className="gentle-stepper-label">{step}</span>
          </button>
        );
      })}
    </div>
  );
};

// Relax typings for UI components to avoid prop-type conflicts
const VoiceStatusAny: any = VoiceStatus;
const ResonanceIndicatorAny: any = ResonanceIndicator;
const EmotionalCardAny: any = EmotionalCard;
const HealMonitorAny: any = HealMonitor;

// -----------------------------------------------------------------------------
// Component
// -----------------------------------------------------------------------------

const NewGroupTripPage = () => {
  const router = useRouter();

  const [currentStep, setCurrentStep] = useState(0);
  const [resonance, setResonance] = useState<string>('calm');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [formData, setFormData] = useState<any>({
    title: '',
    destination: '',
    date: new Date(Date.now() + 86400000 * 30).toISOString().split('T')[0],
    duration: '7',
    groupSize: 10,
    resonance: 'calm',
    description: '',
    tags: [],
    accessibilityFeatures: [],
    emotionalProfile: {
      calm: 0.7,
      curious: 0.5,
      engaged: 0.3,
      stressed: 0.1,
    },
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isAnimating, setIsAnimating] = useState(false);
  const [draftSaved, setDraftSaved] = useState(false);

  const formRef = useRef<HTMLDivElement>(null);

  const { currentLoad } = useCognitiveLoad();
  const { resonanceLevel, boost, emotionalState } = useEmotionalResonance();

  const voice: any = useVoiceProcessing();
  const isListening: boolean =
    voice?.isListening ?? voice?.isVoiceActive ?? false;
  const transcript: string =
    voice?.transcript ?? voice?.lastInput?.transcript ?? '';
  const startListening = voice?.startListening ?? voice?.startVoiceSession;
  const stopListening = voice?.stopListening ?? voice?.cancelVoiceSession;
  const voiceError = voice?.voiceError ?? voice?.processingError ?? null;

  // ---------------------------------------------------------------------------
  // Init
  // ---------------------------------------------------------------------------

  useEffect(() => {
    applyDyslexiaStyles('new-group-trip' as any);

    const draft = localStorage.getItem('group-trip-draft');
    if (draft) {
      try {
        setFormData(JSON.parse(draft));
        whisperEvent('draft_loaded', 'reassuring');
      } catch {}
    }
  }, []);

  useEffect(() => {
    if (!isListening && transcript) handleVoiceCommand(transcript);
  }, [transcript, isListening]);

  // Emotional resonance system
  useEffect(() => {
    let newRes = 'calm';

    if (voiceError || currentLoad > COGNITIVE_LOAD_LIMIT * 0.7)
      newRes = 'stressed';
    if (currentStep >= 2) newRes = 'engaged';
    if (isSubmitting) newRes = 'curious';

    setResonance(newRes);
    if (newRes !== 'calm') boost();

    if (formData.resonance !== newRes) {
      setFormData((prev: any) => ({ ...prev, resonance: newRes }));
    }
  }, [
    currentStep,
    isSubmitting,
    voiceError,
    currentLoad,
    boost,
    formData.resonance,
  ]);

  // ---------------------------------------------------------------------------
  // Voice Commands
  // ---------------------------------------------------------------------------

  const handleVoiceCommand = useCallback(
    (command: string) => {
      const c = command.toLowerCase();

      switch (true) {
        case /next step/.test(c):
          handleNextStep();
          break;

        case /previous step/.test(c):
          handlePrevStep();
          break;

        case /set title (.+)/.test(c):
          setFormData((prev: any) => ({
            ...prev,
            title: c.match(/set title (.+)/)![1],
          }));
          break;

        case /set destination (.+)/.test(c):
          setFormData((prev: any) => ({
            ...prev,
            destination: c.match(/set destination (.+)/)![1],
          }));
          break;

        case /set date/.test(c):
          setFormData((prev: any) => ({
            ...prev,
            date: new Date().toISOString().split('T')[0],
          }));
          break;

        case /set group size (\d+)/.test(c): {
          const size = parseInt(c.match(/set group size (\d+)/)![1], 10);
          if (!isNaN(size)) {
            setFormData((prev: any) => ({ ...prev, groupSize: size }));
          }
          break;
        }

        case /set duration (\d+) days/.test(c):
          setFormData((prev: any) => ({
            ...prev,
            duration: c.match(/set duration (\d+) days/)![1],
          }));
          break;

        case /add tag (.+)/.test(c): {
          const tag = c.match(/add tag (.+)/)![1];
          setFormData((prev: any) => {
            if (prev.tags.includes(tag)) return prev;
            return { ...prev, tags: [...prev.tags, tag] };
          });
          break;
        }

        case /remove tag (.+)/.test(c): {
          const rm = c.match(/remove tag (.+)/)![1];
          setFormData((prev: any) => ({
            ...prev,
            tags: prev.tags.filter((t: string) => t !== rm),
          }));
          break;
        }

        case /add feature (.+)/.test(c): {
          const f = c.match(/add feature (.+)/)![1];
          const full = ACCESSIBILITY_FEATURES.find((x) =>
            x.toLowerCase().includes(f.toLowerCase()),
          );
          if (full) {
            setFormData((prev: any) => {
              if (prev.accessibilityFeatures.includes(full)) return prev;
              return {
                ...prev,
                accessibilityFeatures: [...prev.accessibilityFeatures, full],
              };
            });
          }
          break;
        }

        case /remove feature (.+)/.test(c): {
          const rmf = c.match(/remove feature (.+)/)![1];
          setFormData((prev: any) => ({
            ...prev,
            accessibilityFeatures: prev.accessibilityFeatures.filter(
              (x: string) => x !== rmf,
            ),
          }));
          break;
        }

        case /save draft/.test(c):
          saveDraft();
          break;

        case /submit trip/.test(c):
          handleSubmit();
          break;

        case /set description (.+)/.test(c): {
          const d = c.match(/set description (.+)/)![1];
          setFormData((prev: any) => {
            const combined = `${prev.description || ''} ${d}`.trim();
            return {
              ...prev,
              description: emotionalTruncate(combined, {
                maxLength: 500,
              } as any),
            };
          });
          break;
        }
      }
    },
    [currentStep],
  );

  // ---------------------------------------------------------------------------
  // Handlers
  // ---------------------------------------------------------------------------

  const handleNextStep = () => {
    if (!validateStep()) return;
    setIsAnimating(true);
    setTimeout(() => {
      setCurrentStep((p) => Math.min(p + 1, FORM_STEPS.length - 1));
      setIsAnimating(false);
      whisperEvent('step_advanced', 'gentle');
      scrollToTop();
    }, 300);
  };

  const handlePrevStep = () => {
    setIsAnimating(true);
    setTimeout(() => {
      setCurrentStep((p) => Math.max(p - 1, 0));
      setIsAnimating(false);
      whisperEvent('step_returned', 'soft');
      scrollToTop();
    }, 300);
  };

  const scrollToTop = () => {
    if (formRef.current)
      formRef.current.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleInputChange = (e: any) => {
    const { name, value } = e.target;

    if (errors[name]) {
      setErrors((prev) => {
        const n = { ...prev };
        delete n[name];
        return n;
      });
    }

    setFormData((p: any) => ({ ...p, [name]: value }));
  };

  const handleTagAdd = (tag: string) => {
    setFormData((prev: any) => {
      if (prev.tags.includes(tag) || prev.tags.length >= 5) return prev;
      return { ...prev, tags: [...prev.tags, tag] };
    });
  };

  const handleTagRemove = (tag: string) => {
    setFormData((prev: any) => ({
      ...prev,
      tags: prev.tags.filter((t: string) => t !== tag),
    }));
  };

  const toggleAccessibilityFeature = (feature: string) => {
    setFormData((prev: any) =>
      prev.accessibilityFeatures.includes(feature)
        ? {
            ...prev,
            accessibilityFeatures: prev.accessibilityFeatures.filter(
              (f: string) => f !== feature,
            ),
          }
        : {
            ...prev,
            accessibilityFeatures: [...prev.accessibilityFeatures, feature],
          },
    );
  };

  const validateStep = (): boolean => {
    const n: Record<string, string> = {};

    if (currentStep === 0) {
      if (!formData.title || formData.title.trim().length < 5)
        n.title =
          'Please provide a clear trip title (minimum 5 characters).';
      if (!formData.destination || formData.destination.trim().length < 3)
        n.destination = 'Please provide a destination.';
      if (!formData.date) n.date = 'Please select a start date.';
    }

    if (currentStep === 1) {
      if (!formData.groupSize || Number(formData.groupSize) < 2)
        n.groupSize = 'Group size must be at least 2.';
      if (!formData.duration || Number(formData.duration) < 1)
        n.duration = 'Please enter a valid duration.';
    }

    if (currentStep === 2) {
      if (!formData.accessibilityFeatures?.length)
        n.accessibilityFeatures =
          'Please select at least one accessibility feature.';
    }

    if (Object.keys(n).length > 0) {
      setErrors(n);
      whisperEvent('validation_error', 'gentle');
      return false;
    }

    return true;
  };

  const saveDraft = () => {
    localStorage.setItem('group-trip-draft', JSON.stringify(formData));
    setDraftSaved(true);
    whisperEvent('draft_saved', 'reassuring');
    setTimeout(() => setDraftSaved(false), 3000);
  };

  const handleSubmit = async () => {
    if (!validateStep()) return;

    setIsSubmitting(true);

    try {
      localStorage.removeItem('group-trip-draft');
      whisperEvent('trip_created', 'positive');

      setTimeout(() => {
        router.push('/GroupTrips?created=true');
      }, 1500);
    } catch {
      setIsSubmitting(false);
      whisperEvent('submission_failed', 'reassuring');
      setErrors({
        general: 'Failed to create trip. Please try again later.',
      });
    }
  };

  // ---------------------------------------------------------------------------
  // Step Content
  // ---------------------------------------------------------------------------

  const renderStepContent = () => {
    switch (currentStep) {
      case 0:
        return (
          <div className="form-step">
            <h3 className="step-title">Trip Basics</h3>
            <p className="step-guidance">
              Start with the essential details of your journey.
            </p>

            <div className="form-group">
              <label htmlFor="title" className="calm-label">
                Journey Title *
              </label>
              <input
                type="text"
                id="title"
                name="title"
                value={formData.title || ''}
                onChange={handleInputChange}
                className={`soft-input ${errors.title ? 'error' : ''}`}
                placeholder="Descriptive and gentle title"
                aria-describedby="title-help"
                maxLength={60}
              />
              {errors.title && (
                <div className="error-message">{errors.title}</div>
              )}
              <small id="title-help" className="gentle-note">
                Example: &quot;Quiet Forest Retreat for Sensory-Sensitive
                Travelers&quot;
              </small>
            </div>

            <div className="form-group">
              <label htmlFor="destination" className="calm-label">
                Destination *
              </label>
              <input
                type="text"
                id="destination"
                name="destination"
                value={formData.destination || ''}
                onChange={handleInputChange}
                className={`soft-input ${
                  errors.destination ? 'error' : ''
                }`}
                placeholder="Country, region, or specific location"
              />
              {errors.destination && (
                <div className="error-message">{errors.destination}</div>
              )}
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="date" className="calm-label">
                  Start Date *
                </label>
                <input
                  type="date"
                  id="date"
                  name="date"
                  value={formData.date || ''}
                  onChange={handleInputChange}
                  className={`soft-input ${errors.date ? 'error' : ''}`}
                  min={new Date().toISOString().split('T')[0]}
                />
                {errors.date && (
                  <div className="error-message">{errors.date}</div>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="duration" className="calm-label">
                  Duration (Days)
                </label>
                <input
                  type="number"
                  id="duration"
                  name="duration"
                  value={formData.duration || ''}
                  onChange={handleInputChange}
                  className="soft-input"
                  min={1}
                  max={30}
                />
              </div>
            </div>

            <p className="text-xs opacity-70 mt-2">
              Last tuned: {computeAdaptiveTimeWindow(Date.now(), 500, 5000)}
            </p>
          </div>
        );

      case 1:
        return (
          <div className="form-step">
            <h3 className="step-title">Group & Sensory Profile</h3>
            <p className="step-guidance">
              Define the group experience and sensory environment.
            </p>

            <div className="form-group">
              <label htmlFor="groupSize" className="calm-label">
                Maximum Group Size *
              </label>
              <input
                type="number"
                id="groupSize"
                name="groupSize"
                value={formData.groupSize || ''}
                onChange={handleInputChange}
                className={`soft-input ${
                  errors.groupSize ? 'error' : ''
                }`}
                min={2}
                max={20}
              />
              {errors.groupSize && (
                <div className="error-message">{errors.groupSize}</div>
              )}
            </div>

            <div className="form-group">
              <label className="calm-label">Expected Resonance *</label>
              <div className="resonance-selector">
                {(['calm', 'curious', 'engaged'] as const).map((state) => (
                  <button
                    key={state}
                    type="button"
                    className={`resonance-option ${
                      formData.resonance === state ? 'active' : ''
                    }`}
                    onClick={() =>
                      setFormData((prev: any) => ({
                        ...prev,
                        resonance: state,
                      }))
                    }
                  >
                    {state.charAt(0).toUpperCase() + state.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="tags" className="calm-label">
                Journey Tags
              </label>
              <input
                type="text"
                id="tags"
                className="soft-input"
                placeholder="Add tags"
                onKeyDown={(e: any) => {
                  if (e.key === 'Enter' && e.currentTarget.value.trim()) {
                    handleTagAdd(e.currentTarget.value.trim());
                    e.currentTarget.value = '';
                    e.preventDefault();
                  }
                }}
                maxLength={20}
              />

              <div className="tags-container">
                {formData.tags.length > 0 ? (
                  formData.tags.map((tag: string) => (
                    <span key={tag} className="soft-tag">
                      {tag}
                      <button
                        type="button"
                        className="tag-remove"
                        onClick={() => handleTagRemove(tag)}
                      >
                        &times;
                      </button>
                    </span>
                  ))
                ) : (
                  <span className="gentle-note">No tags added yet</span>
                )}
              </div>
            </div>
          </div>
        );

      case 2:
        return (
          <div className="form-step">
            <h3 className="step-title">Accessibility Features</h3>
            <p className="step-guidance">
              Select accommodations for sensory and accessibility needs.
            </p>

            <div className="form-group">
              <label className="calm-label">Select Features *</label>
              {errors.accessibilityFeatures && (
                <div className="error-message">
                  {errors.accessibilityFeatures}
                </div>
              )}

              <div className="accessibility-grid">
                {ACCESSIBILITY_FEATURES.map((feature) => (
                  <div key={feature} className="feature-option">
                    <input
                      type="checkbox"
                      id={`feature-${feature}`}
                      checked={
                        formData.accessibilityFeatures?.includes(feature) ||
                        false
                      }
                      onChange={() =>
                        toggleAccessibilityFeature(feature)
                      }
                      className="feature-checkbox"
                    />
                    <label
                      htmlFor={`feature-${feature}`}
                      className="feature-label"
                    >
                      {feature}
                    </label>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );

      case 3:
        return (
          <div className="form-step">
            <h3 className="step-title">Review Your Journey</h3>
            <p className="step-guidance">
              Finalize and share your group trip proposal.
            </p>

            <div className="review-section">
              <div className="review-group">
                <h4 className="review-title">Journey Overview</h4>

                <div className="review-item">
                  <span className="review-label">Title:</span>
                  <span className="review-value">
                    {formData.title || 'Not provided'}
                  </span>
                </div>

                <div className="review-item">
                  <span className="review-label">Destination:</span>
                  <span className="review-value">
                    {formData.destination || 'Not provided'}
                  </span>
                </div>

                <div className="review-item">
                  <span className="review-label">Start Date:</span>
                  <span className="review-value">
                    {formData.date
                      ? new Date(
                          formData.date as string,
                        ).toLocaleDateString()
                      : 'Not set'}
                  </span>
                </div>

                <div className="review-item">
                  <span className="review-label">Duration:</span>
                  <span className="review-value">
                    {formData.duration
                      ? `${formData.duration} days`
                      : 'Not set'}
                  </span>
                </div>
              </div>

              <div className="review-group">
                <h4 className="review-title">Group Details</h4>

                <div className="review-item">
                  <span className="review-label">Group Size:</span>
                  <span className="review-value">
                    {formData.groupSize
                      ? `Up to ${formData.groupSize} travelers`
                      : 'Not set'}
                  </span>
                </div>

                <div className="review-item">
                  <span className="review-label">Resonance:</span>
                  <span className="review-value">
                    {formData.resonance
                      ? formData.resonance.charAt(0).toUpperCase() +
                        formData.resonance.slice(1)
                      : 'Not set'}
                  </span>
                </div>

                <div className="review-item">
                  <span className="review-label">Tags:</span>
                  <span className="review-value">
                    {formData.tags.length > 0
                      ? formData.tags.join(', ')
                      : 'None added'}
                  </span>
                </div>
              </div>

              {formData.accessibilityFeatures.length > 0 && (
                <div className="review-group">
                  <h4 className="review-title">
                    Accessibility Features
                  </h4>
                  <ul className="review-list">
                    {formData.accessibilityFeatures.map((f: string) => (
                      <li key={f} className="review-item">
                        {f}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="form-group">
                <label htmlFor="description" className="calm-label">
                  Journey Description
                </label>
                <textarea
                  id="description"
                  name="description"
                  value={formData.description || ''}
                  onChange={handleInputChange}
                  className="soft-textarea"
                  rows={6}
                  maxLength={500}
                />
                <small className="gentle-note">
                  {500 - (formData.description?.length || 0)} characters
                  remaining
                </small>
                {errors.description && (
                  <div className="error-message">
                    {errors.description}
                  </div>
                )}
              </div>
            </div>

            {errors.general && (
              <div className="error-card">
                <EmotionalCardAny
                  title="Trip creation error"
                  content={errors.general}
                />
              </div>
            )}
          </div>
        );

      default:
        return null;
    }
  };

  // ---------------------------------------------------------------------------
  // Cognitive overload
  // ---------------------------------------------------------------------------

  if (currentLoad > COGNITIVE_LOAD_LIMIT) {
    return (
      <div className="calm-overlay">
        <div className="error-card">
          <EmotionalCardAny
            title="Mindful Pause"
            content="Let's gently pause the creation process. You can return to this journey whenever you feel ready."
          />
          <DogsBodLoader />
          <button
            className="soft-resume"
            onClick={() => window.location.reload()}
          >
            Continue when ready
          </button>
        </div>
      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // Render
  // ---------------------------------------------------------------------------

  return (
    <div className="new-group-trip-container">
      <HealMonitorAny resonance={resonanceLevel} />

      <div className="voice-control-bar">
        <VoiceStatusAny
          isListening={isListening}
          onStart={startListening}
          onStop={stopListening}
          resonance={resonance}
        />
        <ResonanceIndicatorAny state={emotionalState as any} />
      </div>

      <CalmSection title="Create a Gentle Journey">
        <div className="creation-header">
          <GentleTitle>Create a Gentle Journey</GentleTitle>
          <p className="soft-guidance">
            Propose a group trip designed with neurodiverse needs in mind.
          </p>
        </div>

        <GentleStepper
          steps={FORM_STEPS.map((s) => s.title)}
          currentStep={currentStep}
          onStepClick={(i) => {
            if (i < currentStep) {
              setCurrentStep(i);
              scrollToTop();
            }
          }}
        />
      </CalmSection>

      <div
        ref={formRef}
        className={`form-container ${
          isAnimating ? 'fade-out' : 'fade-in'
        }`}
      >
        {renderStepContent()}
      </div>

      <CalmSection title="Journey Actions">
        <div className="form-actions">
          <div className="action-group">
            <button
              className="secondary-button"
              onClick={saveDraft}
              disabled={draftSaved}
            >
              {draftSaved ? 'Draft Saved!' : 'Save Draft'}
            </button>

            <button
              className="secondary-button"
              onClick={handlePrevStep}
              disabled={currentStep === 0}
            >
              Back
            </button>
          </div>

          <div className="action-group">
            {currentStep < FORM_STEPS.length - 1 ? (
              <button
                className="primary-button"
                onClick={handleNextStep}
              >
                Continue
              </button>
            ) : (
              <button
                className="primary-button"
                onClick={handleSubmit}
                disabled={isSubmitting}
              >
                {isSubmitting
                  ? 'Sharing Journey...'
                  : 'Propose Journey'}
              </button>
            )}
          </div>
        </div>
      </CalmSection>

      <CalmSection title="Journey Creation Principles">
        <div className="creation-guidelines">
          <h3 className="gentle-subtitle">
            Journey Creation Principles
          </h3>
          <ul className="calm-list">
            <li>Prioritize sensory safety and emotional comfort.</li>
            <li>Include structured downtime and predictable schedules.</li>
            <li>Be transparent about challenges and accommodations.</li>
            <li>Respect neurodiverse communication styles.</li>
            <li>Design for flexibility and opt-out options.</li>
          </ul>

          <div className="emotional-support-note">
            <p>
              <strong>Note:</strong> All trips are reviewed by our
              community care team before publication.
            </p>
          </div>
        </div>
      </CalmSection>
    </div>
  );
};

export default NewGroupTripPage;
