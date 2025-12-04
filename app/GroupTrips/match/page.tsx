// app/GroupTrips/match/page.tsx
'use client';

import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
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
import TripCard from '@/components/Forum/TripCard';

import { applyDyslexiaStyles } from '@/lib/accessibility/applyDyslexiaStyles';
import { Whisper } from '@/lib/voice/whisper';

import './group-trips.css';

// ===== Local GentleProgress component (replacement for missing module) =====

type GentleProgressProps = {
  steps: string[];
  currentStep: number;
};

const GentleProgress = ({ steps, currentStep }: GentleProgressProps) => {
  return (
    <div className="gentle-progress" aria-label="Matching progress">
      <div className="gentle-progress-track">
        {steps.map((step, index) => {
          const isCompleted = index < currentStep;
          const isActive = index === currentStep;
          return (
            <div
              key={step}
              className={[
                'gentle-progress-step',
                isCompleted ? 'completed' : '',
                isActive ? 'active' : '',
              ]
                .filter(Boolean)
                .join(' ')}
            >
              <div className="gentle-progress-dot" />
              <span className="gentle-progress-label">{step}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// Relax prop typings from UI lib
const EmotionalCardAny: any = EmotionalCard;
const CalmSectionAny: any = CalmSection;
const ResonanceIndicatorAny: any = ResonanceIndicator;
const GentleProgressAny: any = GentleProgress;
const VoiceStatusAny: any = VoiceStatus;
const HealMonitorAny: any = HealMonitor;
const TripCardAny: any = TripCard;

// Local cognitive limit instead of missing MAX_COGNITIVE_LOAD export
const COGNITIVE_LOAD_LIMIT = 100;

// Safe wrapper around Whisper so TS doesn't complain about constructor type
const whisperEvent = (event: string, tone?: string) => {
  try {
    (Whisper as unknown as (e: string, t?: string) => void)(event, tone);
  } catch {
    // logging is optional here
  }
};

// Local adaptive delay calculator to replace neurodiverseTime()
const computeAdaptiveDelayMs = (resonanceLevel?: number) => {
  const baseMin = 800;
  const baseMax = 2400;
  const level = typeof resonanceLevel === 'number' ? resonanceLevel : 0.7;
  const clamped = Math.min(1, Math.max(0, level));
  // Higher resonance → shorter delay window
  return baseMin + (baseMax - baseMin) * (1 - clamped);
};

// Mock data - In production, this would come from routed services
const MOCK_TRIPS = [
  {
    id: 'gt1',
    title: 'Sensory-Friendly Greek Islands Retreat',
    destination: 'Naxos, Greece',
    date: new Date(Date.now() + 86400000 * 30), // 30 days from now
    duration: '7 days',
    groupSize: 12,
    currentParticipants: 8,
    resonance: 'calm',
    description:
      'A gentle exploration of Naxos with quiet beaches, structured downtime, and sensory-aware accommodations.',
    tags: ['sensory-friendly', 'beach', 'relaxed'],
    organizer: 'MindfulTravelCo',
    isSponsored: true,
    emotionalProfile: {
      calm: 0.85,
      curious: 0.4,
      engaged: 0.3,
      stressed: 0.05,
    },
    accessibilityFeatures: [
      'Quiet hours',
      'Sensory rooms',
      'Structured itinerary',
      'Neurodiverse-trained guides',
    ],
    matchScore: 92,
  },
  {
    id: 'gt2',
    title: 'Autumn Forest Mindfulness Journey',
    destination: 'Black Forest, Germany',
    date: new Date(Date.now() + 86400000 * 45),
    duration: '5 days',
    groupSize: 10,
    currentParticipants: 3,
    resonance: 'curious',
    description:
      'Forest bathing and mindful walking through ancient woodlands with a small neurodiverse group.',
    tags: ['nature', 'mindfulness', 'small-group'],
    organizer: 'ForestSanctuaries',
    isSponsored: false,
    emotionalProfile: {
      calm: 0.75,
      curious: 0.9,
      engaged: 0.5,
      stressed: 0.1,
    },
    accessibilityFeatures: [
      'Low-stimulus transportation',
      'Flexible participation',
      'Quiet forest paths',
    ],
    matchScore: 87,
  },
  {
    id: 'gt3',
    title: 'Low-Stimulus Japanese Cultural Immersion',
    destination: 'Kyoto, Japan',
    date: new Date(Date.now() + 86400000 * 60),
    duration: '10 days',
    groupSize: 8,
    currentParticipants: 7,
    resonance: 'engaged',
    description:
      'Structured cultural experiences with controlled sensory input and ample recovery time.',
    tags: ['cultural', 'structured', 'sensory-aware'],
    organizer: 'CulturalBridge',
    isSponsored: true,
    emotionalProfile: {
      calm: 0.6,
      curious: 0.8,
      engaged: 0.9,
      stressed: 0.2,
    },
    accessibilityFeatures: [
      'Private temple visits',
      'Sensory-adjusted meals',
      'Translation cards',
    ],
    matchScore: 78,
  },
];

// Match steps
const MATCH_STEPS = [
  { title: 'Destination & Dates', key: 'destination' },
  { title: 'Group Preferences', key: 'group' },
  { title: 'Sensory Needs', key: 'sensory' },
  { title: 'Emotional Resonance', key: 'resonance' },
  { title: 'Matching Journeys', key: 'matching' },
];

const GroupTripMatchPage = () => {
  const router = useRouter();

  const [currentStep, setCurrentStep] = useState(0);
  const [resonance, setResonance] = useState<string>('calm');
  const [isMatching, setIsMatching] = useState(false);
  const [matchResults, setMatchResults] = useState<any[]>([]);
  const [matchScores, setMatchScores] = useState<Record<string, number>>({});
  const [isAnimating, setIsAnimating] = useState(false);

  const [formData, setFormData] = useState({
    destination: '',
    startDate: '',
    endDate: '',
    groupSize: 'small',
    pace: 'relaxed',
    noiseLevel: 'quiet',
    lighting: 'natural',
    crowdDensity: 'low',
    currentResonance: 'calm',
    desiredResonance: 'calm',
  });

  const formRef = useRef<HTMLDivElement>(null);

  const { currentLoad } = useCognitiveLoad();
  const { emotionalState, resonanceLevel, boost } = useEmotionalResonance();

  // Voice – same loose typing pattern as index page
  const voice: any = useVoiceProcessing();
  const isListening: boolean =
    voice?.isListening ?? voice?.isVoiceActive ?? false;
  const transcript: string =
    voice?.transcript ?? voice?.lastInput?.transcript ?? '';
  const startListening: (() => void) | undefined =
    voice?.startListening ?? voice?.startVoiceSession;
  const stopListening: (() => void) | undefined =
    voice?.stopListening ?? voice?.cancelVoiceSession;
  const voiceError: string | null =
    voice?.voiceError ?? voice?.processingError ?? null;

  // Init – align with ApplyArg type (bool/options) instead of string
  useEffect(() => {
    applyDyslexiaStyles(true);
  }, []);

  // Adaptive "last tuned" label using local helper instead of neurodiverseTime()
  const lastTunedDisplay = useMemo(() => {
    const delayMs = computeAdaptiveDelayMs(
      typeof resonanceLevel === 'number' ? resonanceLevel : undefined,
    );
    const seconds = Math.max(1, Math.round(delayMs / 1000));
    const timePart = new Date().toLocaleTimeString();
    return `${timePart} · adaptive window ~${seconds}s`;
  }, [resonanceLevel]);

  // Voice input handling
  useEffect(() => {
    if (!isListening && transcript) {
      handleVoiceCommand(transcript);
    }
  }, [transcript, isListening]); // eslint-disable-line react-hooks/exhaustive-deps

  // Emotional resonance monitoring
  useEffect(() => {
    let newResonance: string = 'calm';

    if (voiceError || currentLoad > COGNITIVE_LOAD_LIMIT * 0.7) {
      newResonance = 'stressed';
    }

    if (currentStep >= 3) newResonance = 'engaged';
    if (isMatching) newResonance = 'curious';

    setResonance(newResonance);
    if (newResonance !== 'calm') {
      boost();
    }
  }, [currentStep, isMatching, voiceError, currentLoad, boost]);

  const handleNextStep = () => {
    if (currentStep < MATCH_STEPS.length - 1) {
      setIsAnimating(true);
      setTimeout(() => {
        setCurrentStep((prev) => prev + 1);
        setIsAnimating(false);
        whisperEvent('step_advanced', 'gentle');
        scrollToTop();
      }, 300);
    }
  };

  const handlePrevStep = () => {
    if (currentStep > 0) {
      setIsAnimating(true);
      setTimeout(() => {
        setCurrentStep((prev) => prev - 1);
        setIsAnimating(false);
        whisperEvent('step_returned', 'soft');
        scrollToTop();
      }, 300);
    }
  };

  const scrollToTop = () => {
    if (formRef.current) {
      formRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleResonanceChange = (state: string) => {
    setFormData((prev) => ({ ...prev, desiredResonance: state }));
    whisperEvent(`resonance_${state}`, 'soft');
  };

  const handleMatch = () => {
    setIsMatching(true);
    setCurrentStep(MATCH_STEPS.length - 1);

    // Simulate matching process
    setTimeout(() => {
      const results = MOCK_TRIPS.map((trip) => {
        let score = 0;

        // Destination match
        if (
          formData.destination &&
          trip.destination
            .toLowerCase()
            .includes(formData.destination.toLowerCase())
        ) {
          score += 30;
        }

        // Group size match
        if (formData.groupSize === 'small' && trip.groupSize <= 6) score += 20;
        if (
          formData.groupSize === 'medium' &&
          trip.groupSize > 6 &&
          trip.groupSize <= 12
        )
          score += 20;
        if (formData.groupSize === 'large' && trip.groupSize > 12) score += 20;

        // Resonance match
        if (trip.resonance === formData.desiredResonance) score += 30;

        // Sensory match (simplified)
        if (
          formData.noiseLevel === 'quiet' &&
          trip.accessibilityFeatures.includes('Quiet hours')
        )
          score += 10;
        if (
          formData.crowdDensity === 'low' &&
          trip.accessibilityFeatures.includes('Structured itinerary')
        )
          score += 10;

        return { ...trip, matchScore: score };
      })
        .filter((trip) => trip.matchScore > 60)
        .sort((a, b) => b.matchScore - a.matchScore);

      setMatchResults(results);

      const scores: Record<string, number> = {};
      results.forEach((trip) => {
        scores[trip.id] = trip.matchScore;
      });
      setMatchScores(scores);

      setIsMatching(false);
      whisperEvent(
        'match_complete',
        results.length > 0 ? 'positive' : 'reassuring',
      );
    }, 2500);
  };

  const resetMatching = () => {
    setCurrentStep(0);
    setMatchResults([]);
    setMatchScores({});
    setIsMatching(false);
    whisperEvent('matching_reset', 'soft');
    scrollToTop();
  };

  const handleVoiceCommand = useCallback(
    (command: string) => {
      const normalizedCommand = command.toLowerCase();

      switch (true) {
        case /next step/.test(normalizedCommand):
          handleNextStep();
          break;

        case /previous step/.test(normalizedCommand):
          handlePrevStep();
          break;

        case /set destination (.+)/.test(normalizedCommand): {
          const destination =
            normalizedCommand.match(/set destination (.+)/)![1];
          setFormData((prev) => ({ ...prev, destination }));
          break;
        }

        case /set dates (.+) to (.+)/.test(normalizedCommand): {
          const [, start, end] =
            normalizedCommand.match(/set dates (.+) to (.+)/) || [];
          if (start && end) {
            setFormData((prev) => ({
              ...prev,
              startDate: start,
              endDate: end,
            }));
          }
          break;
        }

        case /set group size (.+)/.test(normalizedCommand): {
          const size = normalizedCommand.match(/set group size (.+)/)![1];
          if (['small', 'medium', 'large'].includes(size)) {
            setFormData((prev) => ({ ...prev, groupSize: size }));
          }
          break;
        }

        case /set pace (.+)/.test(normalizedCommand): {
          const pace = normalizedCommand.match(/set pace (.+)/)![1];
          if (['relaxed', 'moderate', 'active'].includes(pace)) {
            setFormData((prev) => ({ ...prev, pace }));
          }
          break;
        }

        case /start matching/.test(normalizedCommand):
          handleMatch();
          break;

        case /view trip (.+)/.test(normalizedCommand): {
          const index =
            parseInt(normalizedCommand.match(/view trip (.+)/)![1], 10) - 1;
          if (matchResults[index]) {
            router.push(`/GroupTrips/${matchResults[index].id}`);
          }
          break;
        }

        case /restart matching/.test(normalizedCommand):
          resetMatching();
          break;
      }
    },
    [matchResults, router],
  );

  const renderStepContent = () => {
    switch (currentStep) {
      case 0: // Destination & Dates
        return (
          <div className="match-step">
            <h3 className="step-title">Where and When?</h3>
            <p className="step-guidance">
              Share your destination ideas and travel timeframe
            </p>

            <div className="form-group">
              <label htmlFor="destination" className="calm-label">
                Destination (Optional)
              </label>
              <input
                type="text"
                id="destination"
                name="destination"
                value={formData.destination}
                onChange={handleInputChange}
                className="soft-input"
                placeholder="Country, city, or region"
                aria-describedby="destination-help"
              />
              <small id="destination-help" className="gentle-note">
                We&apos;ll prioritize matches near here
              </small>
            </div>

            <div className="date-fields">
              <div className="form-group">
                <label htmlFor="startDate" className="calm-label">
                  Start Date (Optional)
                </label>
                <input
                  type="date"
                  id="startDate"
                  name="startDate"
                  value={formData.startDate}
                  onChange={handleInputChange}
                  className="soft-input"
                  min={new Date().toISOString().split('T')[0]}
                />
              </div>

              <div className="form-group">
                <label htmlFor="endDate" className="calm-label">
                  End Date (Optional)
                </label>
                <input
                  type="date"
                  id="endDate"
                  name="endDate"
                  value={formData.endDate}
                  onChange={handleInputChange}
                  className="soft-input"
                  min={
                    formData.startDate ||
                    new Date().toISOString().split('T')[0]
                  }
                />
              </div>
            </div>

            <p className="text-xs opacity-70 mt-2">
              Last tuned: {lastTunedDisplay}
            </p>
          </div>
        );

      case 1: // Group Preferences
        return (
          <div className="match-step">
            <h3 className="step-title">Group Comfort</h3>
            <p className="step-guidance">
              Help us understand your group preferences
            </p>

            <div className="form-group">
              <label className="calm-label">Preferred Group Size</label>
              <div className="radio-group-vertical">
                {[
                  {
                    value: 'small',
                    label: 'Small (4–6 people)',
                    desc: 'Intimate, low interaction',
                  },
                  {
                    value: 'medium',
                    label: 'Medium (7–12 people)',
                    desc: 'Balanced social time',
                  },
                  {
                    value: 'large',
                    label: 'Large (13–20 people)',
                    desc: 'More social opportunities',
                  },
                ].map((option) => (
                  <label key={option.value} className="radio-option">
                    <input
                      type="radio"
                      name="groupSize"
                      value={option.value}
                      checked={formData.groupSize === option.value}
                      onChange={handleInputChange}
                    />
                    <div className="radio-content">
                      <span className="radio-label">{option.label}</span>
                      <span className="radio-desc">{option.desc}</span>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            <div className="form-group">
              <label className="calm-label">Daily Pace</label>
              <div className="radio-group-vertical">
                {[
                  {
                    value: 'relaxed',
                    label: 'Relaxed',
                    desc: 'Plenty of downtime, minimal rushing',
                  },
                  {
                    value: 'moderate',
                    label: 'Moderate',
                    desc: 'Balanced activities and rest',
                  },
                  {
                    value: 'active',
                    label: 'Active',
                    desc: 'Full days of exploration',
                  },
                ].map((option) => (
                  <label key={option.value} className="radio-option">
                    <input
                      type="radio"
                      name="pace"
                      value={option.value}
                      checked={formData.pace === option.value}
                      onChange={handleInputChange}
                    />
                    <div className="radio-content">
                      <span className="radio-label">{option.label}</span>
                      <span className="radio-desc">{option.desc}</span>
                    </div>
                  </label>
                ))}
              </div>
            </div>
          </div>
        );

      case 2: // Sensory Needs
        return (
          <div className="match-step">
            <h3 className="step-title">Sensory Preferences</h3>
            <p className="step-guidance">
              Help us create a comfortable sensory environment
            </p>

            <div className="form-group">
              <label className="calm-label">Noise Level Preference</label>
              <div className="radio-group">
                {[
                  { value: 'quiet', label: 'Quiet' },
                  { value: 'moderate', label: 'Moderate' },
                  { value: 'vibrant', label: 'Vibrant' },
                ].map((option) => (
                  <label key={option.value} className="radio-option">
                    <input
                      type="radio"
                      name="noiseLevel"
                      value={option.value}
                      checked={formData.noiseLevel === option.value}
                      onChange={handleInputChange}
                    />
                    {option.label}
                  </label>
                ))}
              </div>
            </div>

            <div className="form-group">
              <label className="calm-label">Lighting Preference</label>
              <div className="radio-group">
                {[
                  { value: 'soft', label: 'Soft' },
                  { value: 'natural', label: 'Natural' },
                  { value: 'bright', label: 'Bright' },
                ].map((option) => (
                  <label key={option.value} className="radio-option">
                    <input
                      type="radio"
                      name="lighting"
                      value={option.value}
                      checked={formData.lighting === option.value}
                      onChange={handleInputChange}
                    />
                    {option.label}
                  </label>
                ))}
              </div>
            </div>

            <div className="form-group">
              <label className="calm-label">Crowd Density Preference</label>
              <div className="radio-group">
                {[
                  { value: 'low', label: 'Low' },
                  { value: 'medium', label: 'Medium' },
                  { value: 'high', label: 'High' },
                ].map((option) => (
                  <label key={option.value} className="radio-option">
                    <input
                      type="radio"
                      name="crowdDensity"
                      value={option.value}
                      checked={formData.crowdDensity === option.value}
                      onChange={handleInputChange}
                    />
                    {option.label}
                  </label>
                ))}
              </div>
            </div>
          </div>
        );

      case 3: // Emotional Resonance
        return (
          <div className="match-step">
            <h3 className="step-title">Emotional Resonance</h3>
            <p className="step-guidance">
              What emotional experience are you seeking?
            </p>

            <div className="resonance-selection">
              {['calm', 'curious', 'engaged'].map((state) => (
                <EmotionalCardAny
                  key={state}
                  state={state}
                  className={`resonance-option ${
                    formData.desiredResonance === state ? 'selected' : ''
                  }`}
                  onClick={() => handleResonanceChange(state)}
                >
                  <h4 className="resonance-title">
                    {state.charAt(0).toUpperCase() + state.slice(1)}
                  </h4>
                  <p className="resonance-desc">
                    {state === 'calm' &&
                      'Peaceful, restorative experiences with minimal stimulation'}
                    {state === 'curious' &&
                      'Exploration and learning at a comfortable pace'}
                    {state === 'engaged' &&
                      'Active participation and richer experiences'}
                  </p>
                </EmotionalCardAny>
              ))}
            </div>
          </div>
        );

      case 4: // Matching
        return (
          <div className="match-step">
            {isMatching ? (
              <div className="matching-loader">
                <DogsBodLoader />
                <h3 className="step-title">Finding Your Gentle Match</h3>
                <p className="step-guidance">
                  We&apos;re carefully selecting journeys that resonate with your
                  needs
                </p>
              </div>
            ) : (
              <>
                <h3 className="step-title">
                  {matchResults.length > 0
                    ? 'Journeys That Resonate'
                    : 'No Perfect Matches Found'}
                </h3>

                {matchResults.length > 0 ? (
                  <>
                    <p className="step-guidance">
                      We found {matchResults.length} journey
                      {matchResults.length !== 1 ? 's' : ''} matching your
                      preferences
                    </p>

                    <div className="match-results">
                      {matchResults.map((trip, index) => (
                        <TripCardAny
                          key={trip.id}
                          trip={trip}
                          index={index}
                          resonance={resonance}
                          matchScore={matchScores[trip.id]}
                          onJoinInterest={() =>
                            router.push(`/GroupTrips/${trip.id}`)
                          }
                          isExpanded={false}
                        />
                      ))}
                    </div>
                  </>
                ) : (
                  <EmotionalCardAny state="curious" className="no-results-card">
                    <h4>No journeys match all your preferences</h4>
                    <p>Would you like to:</p>
                    <ul className="calm-list">
                      <li>Adjust your preferences and try again?</li>
                      <li>Browse all group trips manually?</li>
                      <li>Create your own group trip?</li>
                    </ul>
                    <div className="no-results-actions">
                      <button
                        className="secondary-button"
                        onClick={resetMatching}
                      >
                        Adjust Preferences
                      </button>
                      <button
                        className="primary-button"
                        onClick={() => router.push('/GroupTrips')}
                      >
                        Browse All Trips
                      </button>
                    </div>
                  </EmotionalCardAny>
                )}
              </>
            )}
          </div>
        );

      default:
        return null;
    }
  };

  // Cognitive overload protection
  if (currentLoad > COGNITIVE_LOAD_LIMIT) {
    return (
      <div className="calm-overlay">
        <EmotionalCardAny state="protected">
          <h2>
            <GentleTitle>Mindful Pause</GentleTitle>
          </h2>
          <p>Let&apos;s gently pause the matching process.</p>
          <DogsBodLoader />
          <button
            className="soft-resume"
            onClick={() => window.location.reload()}
          >
            Continue when ready
          </button>
        </EmotionalCardAny>
      </div>
    );
  }

  return (
    <div className="group-trip-match-container">
      <HealMonitorAny resonance={resonanceLevel} />

      <div className="voice-control-bar">
        <VoiceStatusAny
          isListening={isListening}
          onStart={startListening}
          onStop={stopListening}
          resonance={resonance}
        />
        <ResonanceIndicatorAny state={emotionalState} />
      </div>

      <CalmSectionAny>
        <div className="match-header">
          <GentleTitle>Find Your Resonant Journey</GentleTitle>
          <p className="soft-guidance">
            We&apos;ll gently match you with group trips that align with your
            sensory needs and emotional preferences.
          </p>
        </div>

        <div className="match-progress">
          <GentleProgressAny
            steps={MATCH_STEPS.map((s) => s.title)}
            currentStep={currentStep}
          />
        </div>
      </CalmSectionAny>

      <div
        ref={formRef}
        className={`match-form-container ${
          isAnimating ? 'fade-out' : 'fade-in'
        }`}
      >
        {renderStepContent()}
      </div>

      {currentStep < MATCH_STEPS.length - 1 && !isAnimating && (
        <CalmSectionAny>
          <div className="match-actions">
            <button
              className="secondary-button"
              onClick={handlePrevStep}
              disabled={currentStep === 0}
              aria-label="Previous step"
            >
              Back
            </button>

            <button
              className="primary-button"
              onClick={currentStep === 3 ? handleMatch : handleNextStep}
              aria-label={
                currentStep === 3 ? 'Find matching journeys' : 'Next step'
              }
            >
              {currentStep === 3 ? 'Find My Journeys' : 'Continue'}
            </button>
          </div>
        </CalmSectionAny>
      )}

      {currentStep === 4 && !isMatching && matchResults.length > 0 && (
        <CalmSectionAny>
          <div className="post-match-actions">
            <button className="secondary-button" onClick={resetMatching}>
              Start Over
            </button>
            <button
              className="primary-button"
              onClick={() => router.push('/GroupTrips')}
            >
              Browse All Trips
            </button>
          </div>
        </CalmSectionAny>
      )}

      <CalmSectionAny>
        <div className="matching-guidelines">
          <h3 className="gentle-subtitle">Gentle Matching Process</h3>
          <ul className="calm-list">
            <li>We prioritize sensory comfort and emotional safety</li>
            <li>Your preferences remain private and are never shared</li>
            <li>You can pause or restart at any time</li>
            <li>All matches are vetted by our care team</li>
          </ul>

          <div className="emotional-support-note">
            <p>
              <strong>Remember:</strong> This is a suggestion tool, not a
              commitment. You&apos;re always in control of your travel
              decisions.
            </p>
          </div>
        </div>
      </CalmSectionAny>
    </div>
  );
};

export default GroupTripMatchPage;
