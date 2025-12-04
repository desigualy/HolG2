import React, { useState, useEffect, useContext } from 'react';
import type { ComponentType } from 'react';
import { VoiceContext } from '../../context/VoiceContext';
import { useEmotionalResonanceContext } from '../../context/EmotionalResonanceContext';
import { useSpeechOutput } from '../../hooks/voice/useSpeechOutput';
import { useCognitiveLoad } from '../../hooks/cognitive/useCognitiveLoad';
import { useDyslexiaFont } from '../../hooks/accessibility/useDyslexiaFont';
import GentleTitle from '../ui/GentleTitle';
import ResonanceIndicator from '../ui/ResonanceIndicator';
import { EmotionalCard } from '../ui/EmotionalCard';
import { neurodiverseDate } from '../../utils/neurodiverseTime';
import { applyDyslexiaStyles } from '../../lib/accessibility/applyDyslexiaStyles';
import { calculateResonanceMatch } from '../../lib/career/resonanceCalculator';
import './JobListingCard.css';

interface JobListingCardProps {
  job: {
    id: string;
    title: string;
    location: string;
    type: 'full-time' | 'part-time' | 'contract' | 'internship';
    description: string;
    responsibilities: string[];
    requirements: string[];
    preferred?: string[];
    emotionalTraits: string[];
    resonanceScore?: number;
    postedDate: string;
  };
  onApply: (jobId: string) => void;
  onLearnMore: (jobId: string) => void;
  compact?: boolean;
}

const EMOTIONAL_TRAIT_COLORS: Record<string, string> = {
  calm: 'rgba(200, 230, 255, 0.3)',
  reflective: 'rgba(230, 240, 180, 0.3)',
  energetic: 'rgba(255, 200, 200, 0.3)',
  contemplative: 'rgba(200, 220, 255, 0.3)',
  empathetic: 'rgba(220, 200, 255, 0.3)',
  technical: 'rgba(200, 255, 220, 0.3)',
  organized: 'rgba(255, 230, 200, 0.3)',
  creative: 'rgba(255, 200, 255, 0.3)'
};

const TYPE_EMOJIS: Record<string, string> = {
  'full-time': '🕒',
  'part-time': '⏱️',
  contract: '📝',
  internship: '🎓'
};

// Loosen prop typing locally so we can pass state/size safely
const AnyResonanceIndicator = ResonanceIndicator as ComponentType<any>;

export const JobListingCard: React.FC<JobListingCardProps> = ({
  job,
  onApply,
  onLearnMore,
  compact = false
}) => {
  // Voice context is optional – guard it
  const voiceCtx = useContext(VoiceContext);
  const isVoiceActive = voiceCtx?.isVoiceActive ?? false;

  // Emotional resonance – read as any and normalise to a vector
  const emotionalCtx = useEmotionalResonanceContext() as any;
  const resonanceVector =
    emotionalCtx.resonanceVector ??
    emotionalCtx.vector ??
    emotionalCtx.currentVector ??
    emotionalCtx.currentState?.vector ??
    [];

  // Cognitive load + dyslexia
  const { cognitiveLoad } = useCognitiveLoad();
  const { isDyslexic } = useDyslexiaFont();

  const { speakCalmly } = useSpeechOutput();

  const [matchScore, setMatchScore] = useState<number>(0);
  const [isExpanded, setIsExpanded] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isApplied, setIsApplied] = useState(false);

  // Calculate resonance match
  useEffect(() => {
    const score = calculateResonanceMatch(job.emotionalTraits, resonanceVector);
    setMatchScore(score);
  }, [job, resonanceVector]);

  // Apply dyslexia-friendly styles when cognitive load is high or dyslexia mode is on
  useEffect(() => {
    const highLoad = cognitiveLoad * 100 > 60;
    return applyDyslexiaStyles(isDyslexic || highLoad);
  }, [isDyslexic, cognitiveLoad]);

  // Handle voice commands
  useEffect(() => {
    if (!isVoiceActive) return;

    const handleVoiceCommand = (command: string) => {
      const lower = command.toLowerCase();

      if (lower.includes('apply to this job') || lower.includes('apply now')) {
        handleApply();
      }
      if (lower.includes('learn more') || lower.includes('details')) {
        handleLearnMore();
      }
      if (lower.includes('read description')) {
        readDescription();
      }
      if (lower.includes('stop reading')) {
        stopReading();
      }
      if (lower.includes('expand') || lower.includes('open details')) {
        setIsExpanded(true);
      }
      if (lower.includes('collapse') || lower.includes('close details')) {
        setIsExpanded(false);
      }
    };

    registerVoiceCommands(handleVoiceCommand);
    return () => unregisterVoiceCommands();
  }, [isVoiceActive, isExpanded]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleApply = () => {
    if (!isApplied) {
      onApply(job.id);
      setIsApplied(true);

      if (isVoiceActive) {
        speakCalmly(
          `Application started for ${job.title}. We'll guide you through the process.`
        );
      }
    }
  };

  const handleLearnMore = () => {
    onLearnMore(job.id);

    if (isVoiceActive) {
      speakCalmly(`Showing details for ${job.title}`);
    }
  };

  const toggleExpand = () => {
    const next = !isExpanded;
    setIsExpanded(next);

    if (isVoiceActive) {
      speakCalmly(next ? 'Expanding job details' : 'Job details collapsed');
    }
  };

  const readDescription = () => {
    if (isVoiceActive) {
      const description = `${job.title} in ${job.location}. ${job.description}. Responsibilities include ${job.responsibilities.join(
        ', '
      )}.`;
      speakCalmly(description);
      setIsSpeaking(true);
    }
  };

  const stopReading = () => {
    if (isVoiceActive) {
      // convention: second arg true = cancel/stop
      speakCalmly('', true);
      setIsSpeaking(false);
    }
  };

  const renderTypeBadge = () => {
    return (
      <span className="job-type" aria-label={`Job type: ${job.type}`}>
        {TYPE_EMOJIS[job.type] || '💼'} {job.type.replace('-', ' ')}
      </span>
    );
  };

  const renderTraits = () => {
    return (
      <div className="traits-container">
        {job.emotionalTraits.map((trait) => (
          <span
            key={trait}
            className="trait-badge"
            style={{
              backgroundColor:
                EMOTIONAL_TRAIT_COLORS[trait] || 'rgba(200, 200, 200, 0.3)'
            }}
          >
            {trait}
          </span>
        ))}
      </div>
    );
  };

  // Compact variant
  if (compact) {
    return (
      <EmotionalCard
        className={`job-card compact intensity-${Math.round(matchScore * 100)}`}
        aria-labelledby={`job-title-${job.id}`}
      >
        <div className="card-header">
          <AnyResonanceIndicator
            state={
              matchScore > 0.7 ? 'high' : matchScore > 0.5 ? 'medium' : 'low'
            }
            size="small"
          />
          <h3 id={`job-title-${job.id}`} className="job-title">
            {job.title}
          </h3>
          {renderTypeBadge()}
        </div>

        <div className="job-details">
          <span className="job-location">📍 {job.location}</span>
          <span className="job-posted">
            {neurodiverseDate(job.postedDate, 'relative')}
          </span>
        </div>

        {renderTraits()}

        <div className="card-actions">
          <button
            onClick={handleApply}
            className="apply-button"
            disabled={isApplied}
            aria-label={`Apply for ${job.title}`}
          >
            {isApplied ? 'Applied' : 'Apply'}
          </button>
          <button
            onClick={handleLearnMore}
            className="learn-more-button"
            aria-label={`Learn more about ${job.title}`}
          >
            Details
          </button>
        </div>
      </EmotionalCard>
    );
  }

  // Full variant
  return (
    <EmotionalCard
      className={`job-card intensity-${Math.round(
        matchScore * 100
      )} ${isExpanded ? 'expanded' : ''}`}
      aria-labelledby={`job-title-${job.id}`}
    >
      <div className="card-header">
        <div className="header-left">
          <AnyResonanceIndicator
            state={
              matchScore > 0.7 ? 'high' : matchScore > 0.5 ? 'medium' : 'low'
            }
          />
          <div>
            <GentleTitle>
              <span id={`job-title-${job.id}`}>{job.title}</span>
            </GentleTitle>
            <div className="job-meta">
              <span className="job-location">📍 {job.location}</span>
              <span className="job-posted">
                Posted {neurodiverseDate(job.postedDate, 'relative')}
              </span>
            </div>
          </div>
        </div>

        <div className="header-right">
          {renderTypeBadge()}
          <button
            onClick={toggleExpand}
            className="expand-button"
            aria-label={isExpanded ? 'Collapse details' : 'Expand details'}
            aria-expanded={isExpanded}
          >
            {isExpanded ? '▲' : '▼'}
          </button>
        </div>
      </div>

      <div className="job-match">
        <div className="match-meter">
          <div
            className="match-fill"
            style={{ width: `${matchScore * 100}%` }}
            aria-valuenow={matchScore * 100}
            aria-valuemin={0}
            aria-valuemax={100}
          />
        </div>
        <span className="match-label">
          {matchScore > 0.75
            ? 'Strong match'
            : matchScore > 0.5
            ? 'Good match'
            : 'Potential match'}{' '}
          ({Math.round(matchScore * 100)}%)
        </span>
      </div>

      <div className="job-description">
        <p>{job.description}</p>
      </div>

      {renderTraits()}

      {isExpanded && (
        <div className="job-details-expanded">
          <div className="details-section">
            <h4>Key Responsibilities</h4>
            <ul>
              {job.responsibilities.map((item, index) => (
                <li key={index}>{item}</li>
              ))}
            </ul>
          </div>

          <div className="details-section">
            <h4>Requirements</h4>
            <ul>
              {job.requirements.map((item, index) => (
                <li key={index}>{item}</li>
              ))}
            </ul>
          </div>

          {job.preferred && job.preferred.length > 0 && (
            <div className="details-section">
              <h4>Preferred Qualifications</h4>
              <ul>
                {job.preferred.map((item, index) => (
                  <li key={index}>{item}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      <div className="card-actions">
        <div className="voice-actions">
          {isVoiceActive && !isSpeaking && (
            <button
              onClick={readDescription}
              className="voice-button"
              aria-label="Read job description"
            >
              🔊 Read
            </button>
          )}

          {isVoiceActive && isSpeaking && (
            <button
              onClick={stopReading}
              className="voice-button"
              aria-label="Stop reading"
            >
              ⏹️ Stop
            </button>
          )}
        </div>

        <div className="primary-actions">
          <button
            onClick={handleLearnMore}
            className="learn-more-button"
            aria-label={`Learn more about ${job.title}`}
          >
            Full Details
          </button>
          <button
            onClick={handleApply}
            className="apply-button"
            disabled={isApplied}
            aria-label={`Apply for ${job.title}`}
          >
            {isApplied ? '✓ Application Started' : 'Begin Application'}
          </button>
        </div>
      </div>
    </EmotionalCard>
  );
};

// Voice command registration stubs
const registerVoiceCommands = (handler: (cmd: string) => void) => {
  /* Voice SDK integration */
};
const unregisterVoiceCommands = () => {};

export default function AutoStubComponent() {
  return null;
}
