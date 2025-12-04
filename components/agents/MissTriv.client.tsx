'use client';

import React, { useState, useEffect, useCallback } from 'react';
import GentleTitle from '../ui/GentleTitle';
import { EmotionalCard } from '../ui/EmotionalCard';
import ResonanceIndicator from '../ui/ResonanceIndicator';
import { useSpeechOutput } from '@/hooks/voice/useSpeechOutput';
import { useEmotionalResonance } from '@/hooks/emotional/useEmotionalResonance';
import { fetchStaticFallback } from '@/services/fallback/staticFallbackService';
import { applyEmergencyReroute } from '@/lib/fallback/emergencyUtils';
import { generateTrivia } from '@/lib/fallback/triviaGenerator';
import './MissTriv.css';

type TrivMode = 'faq' | 'directions' | 'trivia' | 'emergency' | 'inactive';

type TrivContent = {
  title: string;
  body: string;
  actions?: { label: string; handler: () => void }[];
};

const INITIAL_FAQ = [
  {
    question: 'How do I change my booking?',
    answer:
      "You can modify bookings through your profile page under 'My Trips'. Changes are subject to availability.",
  },
  {
    question: "What's your cancellation policy?",
    answer:
      'Most bookings can be cancelled up to 24 hours before travel. Some special rates may have different policies.',
  },
  {
    question: 'How do I contact support?',
    answer:
      'Our support team is available 24/7 through the Help section. You can also request a callback.',
  },
];

const DIRECTION_TYPES = [
  'airport navigation',
  'hotel check-in',
  'local transportation',
  'visa requirements',
  'cultural etiquette',
];

type LocalSessionState = {
  status: 'active' | 'needs_fallback' | 'emergency';
  emergencyType?: string | null;
  location?: string | null;
};

type MissTrivProps = {
  /** Optional: auto-open in a specific mode when the component mounts */
  autoOpenMode?: TrivMode;
};

const MissTriv: React.FC<MissTrivProps> = ({ autoOpenMode }) => {
  const { speakCalmly, pauseSpeech } = useSpeechOutput();
  const { resonanceLevel } = useEmotionalResonance();

  const [mode, setMode] = useState<TrivMode>('inactive');
  const [content, setContent] = useState<TrivContent | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [activeFAQIndex, setActiveFAQIndex] = useState(0);
  const [sessionState, setSessionState] = useState<LocalSessionState>({
    status: 'active',
    emergencyType: null,
    location: null,
  });
  const [resonanceVector, setResonanceVector] = useState<number[]>([0, 0, 0]);

  // Keep a simple vector in sync with the numeric resonance level
  useEffect(() => {
    const numericResonance = Number(resonanceLevel as any) || 0;
    setResonanceVector([numericResonance, 0, 0]);
  }, [resonanceLevel]);

  const updateSession = (patch: Partial<LocalSessionState>) =>
    setSessionState((prev) => ({ ...prev, ...patch }));

  // Optional auto-open when requested
  useEffect(() => {
    if (autoOpenMode && mode === 'inactive') {
      activateTriv(autoOpenMode);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoOpenMode]);

  // Voice command integration (stubbed – ready for real SDK)
  useEffect(() => {
    const handleVoiceCommand = (command: string) => {
      const c = command.toLowerCase();

      if (c.includes('help') || c.includes('assistance')) {
        activateTriv('faq');
      } else if (c.includes('directions') || c.includes('how to')) {
        activateTriv('directions');
      } else if (c.includes('trivia') || c.includes('interesting fact')) {
        activateTriv('trivia');
      } else if (c.includes('emergency') || c.includes('panic')) {
        activateTriv('emergency');
      } else if (c.includes('stop') || c.includes('enough')) {
        deactivateTriv();
      }
    };

    registerVoiceCommands(handleVoiceCommand);
    return () => unregisterVoiceCommands();
  }, []);

  // Normalize content for dyslexia – currently a safe no-op hook
  const getNormalizedContent = (text: string) => {
    // If you later wire in a real text-normalisation util, do it here.
    return text;
  };

  // Activate a specific Triv mode
  const activateTriv = useCallback(
    (newMode: TrivMode) => {
      pauseSpeech();
      setMode(newMode);
      setIsSpeaking(true);

      switch (newMode) {
        case 'faq': {
          const faq = INITIAL_FAQ[0];
          setContent({
            title: 'Frequently Asked Questions',
            body: faq.answer,
            actions: [
              { label: 'Next question', handler: () => cycleFAQ('next') },
              { label: 'Previous question', handler: () => cycleFAQ('prev') },
            ],
          });
          speakCalmly(`Here's help with your questions. ${faq.question} ${faq.answer}`);
          break;
        }

        case 'directions':
          void fetchDirections('general');
          break;

        case 'trivia':
          generateTravelTrivia();
          break;

        case 'emergency':
          handleEmergency(sessionState.emergencyType || 'general');
          break;

        default:
          break;
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [sessionState.emergencyType]
  );

  // Deactivate Miss Triv
  const deactivateTriv = useCallback(() => {
    pauseSpeech();
    setIsSpeaking(false);
    setMode('inactive');
    setContent(null);

    if (sessionState.status === 'needs_fallback' || sessionState.status === 'emergency') {
      updateSession({ status: 'active', emergencyType: null });
    }
  }, [pauseSpeech, sessionState.status]);

  // Cycle through FAQ items
  const cycleFAQ = (direction: 'next' | 'prev') => {
    pauseSpeech();
    const newIndex =
      direction === 'next'
        ? (activeFAQIndex + 1) % INITIAL_FAQ.length
        : (activeFAQIndex - 1 + INITIAL_FAQ.length) % INITIAL_FAQ.length;

    setActiveFAQIndex(newIndex);

    const faq = INITIAL_FAQ[newIndex];
    setContent({
      title: 'Frequently Asked Questions',
      body: faq.answer,
      actions: [
        { label: 'Next question', handler: () => cycleFAQ('next') },
        { label: 'Previous question', handler: () => cycleFAQ('prev') },
      ],
    });

    speakCalmly(`${faq.question} ${faq.answer}`);
  };

  // Fetch direction-based guidance
  const fetchDirections = async (directionType: string) => {
    try {
      const directions: any = await fetchStaticFallback('directions', directionType);
      const normalizedBody = getNormalizedContent(directions.content);

      setContent({
        title: `Guidance: ${directionType}`,
        body: normalizedBody,
        actions: [
          {
            label: 'More guidance',
            handler: () => {
              const randomType =
                DIRECTION_TYPES[Math.floor(Math.random() * DIRECTION_TYPES.length)];
              void fetchDirections(randomType);
            },
          },
        ],
      });

      speakCalmly(normalizedBody);
    } catch (error) {
      console.error('Direction fetch failed', error);
      setContent({
        title: 'Guidance Unavailable',
        body: 'Gentle directions cannot be provided at this moment. Please try again later.',
        actions: [{ label: 'Return to safety', handler: deactivateTriv }],
      });
    }
  };

  // Generate travel trivia
  const generateTravelTrivia = () => {
    const trivia: any = generateTrivia(resonanceVector as any);
    const normalizedBody = getNormalizedContent(trivia.content);

    setContent({
      title: 'Travel Trivia',
      body: normalizedBody,
      actions: [
        { label: 'Another fact', handler: generateTravelTrivia },
        { label: "That's enough", handler: deactivateTriv },
      ],
    });

    speakCalmly(`Did you know? ${normalizedBody}`);
  };

  // Handle emergency situations
  const handleEmergency = (emergencyType: string) => {
    const emergencyPlan: any = applyEmergencyReroute(
      emergencyType,
      sessionState.location ?? undefined
    );
    const normalizedBody = getNormalizedContent(emergencyPlan.instructions);

    setContent({
      title: `Safety First: ${emergencyPlan.title}`,
      body: normalizedBody,
      actions: (emergencyPlan.actions || []).map((action: any) => ({
        label: action.label,
        handler: () => {
          action.handler?.();
          if (action.resolvesEmergency) {
            updateSession({ status: 'active', emergencyType: null });
            deactivateTriv();
          }
        },
      })),
    });

    // Critical emergency instructions are always spoken
    speakCalmly(`Safety advisory. ${normalizedBody}`, true);
  };

  // If Miss Triv is inactive, render nothing (Ch@ uses her as a passive micro-agent)
  if (mode === 'inactive') {
    return null;
  }

  return (
    <div
      className={`miss-triv-container ${mode}`}
      aria-live="polite"
      role="region"
      aria-label="Miss Triv assistance"
    >
      <EmotionalCard className="miss-triv-card">
        <div className="triv-header">
          {/* ResonanceIndicator currently doesn't accept `level`; just show it from context */}
          <ResonanceIndicator size="small" />
          <GentleTitle>{content?.title || 'Assistance'}</GentleTitle>
          <button
            onClick={deactivateTriv}
            className="close-triv"
            aria-label="Close assistance"
          >
            &times;
          </button>
        </div>

        <div className="triv-content">
          {content ? (
            <>
              <p>{getNormalizedContent(content.body)}</p>

              {content.actions && content.actions.length > 0 && (
                <div className="triv-actions">
                  {content.actions.map((action, index) => (
                    <button
                      key={index}
                      onClick={action.handler}
                      className="triv-action-button"
                    >
                      {action.label}
                    </button>
                  ))}
                </div>
              )}
            </>
          ) : (
            <p>Gathering calm assistance...</p>
          )}
        </div>

        <div className="triv-footer">
          <small>Miss Triv • Static Fallback Agent</small>
          {isSpeaking && <span className="speaking-indicator">Speaking</span>}
        </div>
      </EmotionalCard>
    </div>
  );
};

// Voice command stubs – ready to be wired to your real Voice SDK
const registerVoiceCommands = (_handler: (cmd: string) => void) => {
  /* Voice SDK integration goes here */
};

const unregisterVoiceCommands = () => {
  /* Cleanup for Voice SDK integration */
};

export { MissTriv };
export default MissTriv;
