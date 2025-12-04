// components/Forum/TripCard.tsx
import React, { useState, useRef, useEffect } from 'react';
import { useTrollScan } from '@/hooks/useTrollScan';
import useVoiceNav from '@/hooks/accessibility/useVoiceNav';
import { useDyslexiaFont } from '@/hooks/accessibility/useDyslexiaFont';
import { useEmotionalResonance } from '@/hooks/emotional/useEmotionalResonance';
import { CalmSection, EmotionalCard } from '../ui';
import GentleTitle from '../ui/GentleTitle';
import ResonanceIndicator from '../ui/ResonanceIndicator';
import SponsoredTripBadge from './SponsoredTripBadge';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faUsers,
  faCalendarAlt,
  faMapMarkerAlt,
  faHeart,
  faChevronDown,
  faChevronUp,
  faExclamationTriangle,
  faLock,
  faVolumeUp,
  faInfoCircle,
  faTimes,
  faUser,
} from '@fortawesome/free-solid-svg-icons';
import { format, parseISO } from 'date-fns';

interface Trip {
  id: string;
  title: string;
  destination: string;
  startDate: string;
  endDate: string;
  participants: number;
  maxParticipants?: number;
  description: string;
  sponsored: boolean;
  resonanceScore: number;
  tags: string[];
  isLocked?: boolean;
  organizer: {
    id: string;
    name: string;
    avatar?: string;
    resonanceScore: number;
    isStaff?: boolean;
  };
  likeCount: number;
  liked?: boolean;
  createdAt: string;
}

interface TripCardProps {
  trip: Trip;
  onSelect?: (tripId: string) => void;
  onInterest?: (tripId: string) => void;
  onLike?: (tripId: string) => void;
  className?: string;
  voiceReadable?: boolean;
  resonanceThreshold?: number;
}

const TripCard: React.FC<TripCardProps> = ({
  trip,
  onSelect,
  onInterest,
  onLike,
  className = '',
  voiceReadable = false,
  resonanceThreshold = 0.4,
}) => {
  const { isDyslexic } = useDyslexiaFont();
  const { currentResonance } = useEmotionalResonance();

  // useVoiceNav returns: { isVoiceActive, setIsVoiceActive, registerCommand, unregisterCommand, processCommand }
  const { isVoiceActive, registerCommand, unregisterCommand } = useVoiceNav();

  // Cast to any so we can access initiateScan / trollFlags without fighting TS
  const trollScan = useTrollScan() as any;
  const initiateScan: ((content: string[]) => void) | undefined =
    trollScan?.initiateScan;
  const trollFlags: Record<string, boolean> = trollScan?.trollFlags ?? {};

  const [isExpanded, setIsExpanded] = useState(false);
  const [voiceReading, setVoiceReading] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const detailsRef = useRef<HTMLDivElement>(null);

  const fontClass = isDyslexic
    ? 'font-opendyslexic leading-relaxed'
    : 'font-sans';

  // Scan trip description with Troll agent (if supported)
  useEffect(() => {
    if (!initiateScan) return;
    initiateScan([trip.description]);
  }, [trip.description, initiateScan]);

  // Set up voice commands
  useEffect(() => {
    if (!voiceReadable) return;

    const commands: Record<string, () => void> = {
      'show interest': () => handleInterest(),
      'read details': () => setVoiceReading(true),
      'stop reading': () => setVoiceReading(false),
      'expand trip': () => setIsExpanded(true),
      'collapse trip': () => setIsExpanded(false),
      'show more': () => setShowDetails(true),
      'show less': () => setShowDetails(false),
    };

    Object.entries(commands).forEach(([command, action]) => {
      registerCommand(command, action);
    });

    return () => {
      Object.keys(commands).forEach(command => {
        unregisterCommand(command);
      });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [voiceReadable, registerCommand, unregisterCommand]);

  // Close details when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        detailsRef.current &&
        !detailsRef.current.contains(event.target as Node)
      ) {
        setShowDetails(false);
      }
    };

    if (showDetails) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showDetails]);

  const handleSelect = () => {
    if (trip.isLocked) return;
    onSelect?.(trip.id);
  };

  const handleInterest = () => {
    if (trip.isLocked) return;
    onInterest?.(trip.id);
  };

  const handleLike = (e: React.MouseEvent) => {
    e.stopPropagation();
    onLike?.(trip.id);
  };

  const toggleExpand = () => {
    setIsExpanded(!isExpanded);
  };

  const formatDate = (dateString: string) => {
    return format(parseISO(dateString), 'MMM d, yyyy');
  };

  const formatParticipantText = () => {
    if (trip.maxParticipants) {
      return `${trip.participants} / ${trip.maxParticipants} travelers`;
    }
    return `${trip.participants} traveler${
      trip.participants !== 1 ? 's' : ''
    }`;
  };

  const getResonanceColor = (score: number) => {
    const hue = Math.round(score * 120); // 0 (red) to 120 (green)
    return `hsl(${hue}, 70%, 85%)`;
  };

  const isTrollFlagged = !!trollFlags[trip.description];
  const resonanceMatch = trip.resonanceScore >= resonanceThreshold;
  const isBelowUserResonance =
    trip.resonanceScore < currentResonance - 0.15;

  return (
    <div className={`${className} ${!resonanceMatch ? 'opacity-70' : ''}`}>
      <CalmSection
        title={trip.title}
        aria-labelledby={`trip-title-${trip.id}`}
      >
        <EmotionalCard
          // TS type is narrower than what we actually use – assert to keep runtime behaviour
          variant={
            isTrollFlagged ? ('warning' as any) : ('neutral' as any)
          }
          className={`overflow-hidden transition-all duration-300 ${
            isExpanded ? 'border-blue-300' : 'border-gray-200'
          } ${trip.isLocked ? 'border-l-4 border-l-amber-500' : ''} ${
            isBelowUserResonance ? 'bg-gray-50' : ''
          }`}
        >
          <div
            className={`cursor-pointer ${isExpanded ? 'pb-4' : ''}`}
            aria-expanded={isExpanded}
            aria-controls={`trip-content-${trip.id}`}
            onClick={handleSelect}
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  <GentleTitle
                    level={3}
                    className={`mr-2 ${fontClass} ${
                      trip.isLocked ? 'text-gray-500' : 'text-gray-800'
                    }`}
                  >
                    {trip.title}
                  </GentleTitle>

                  {trip.sponsored && <SponsoredTripBadge />}

                  {trip.isLocked && (
                    <span className="px-2 py-1 bg-gray-100 text-gray-800 text-xs rounded-full flex items-center">
                      <FontAwesomeIcon
                        icon={faLock}
                        className="mr-1"
                      />
                      Locked
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600">
                  <div className="flex items-center">
                    <FontAwesomeIcon
                      icon={faMapMarkerAlt}
                      className="mr-1.5 text-gray-500"
                    />
                    <span className={fontClass}>
                      {trip.destination}
                    </span>
                  </div>

                  <div className="flex items-center">
                    <FontAwesomeIcon
                      icon={faCalendarAlt}
                      className="mr-1.5 text-gray-500"
                    />
                    <span className={fontClass}>
                      {formatDate(trip.startDate)} →{' '}
                      {formatDate(trip.endDate)}
                    </span>
                  </div>

                  <div className="flex items-center">
                    <FontAwesomeIcon
                      icon={faUsers}
                      className="mr-1.5 text-gray-500"
                    />
                    <span className={fontClass}>
                      {formatParticipantText()}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <ResonanceIndicator
                  size="small"
                  aria-label={`Resonance score: ${Math.round(
                    trip.resonanceScore * 100,
                  )}%`}
                />

                <button
                  onClick={handleLike}
                  className={`p-2 rounded-full ${
                    trip.liked
                      ? 'text-red-500 bg-red-50'
                      : 'text-gray-400 hover:bg-gray-100'
                  }`}
                  aria-label={trip.liked ? 'Unlike trip' : 'Like trip'}
                >
                  <FontAwesomeIcon icon={faHeart} />
                  <span className="sr-only">{trip.likeCount}</span>
                </button>

                <div className="relative" ref={detailsRef}>
                  <button
                    onClick={e => {
                      e.stopPropagation();
                      setShowDetails(!showDetails);
                    }}
                    className={`p-2 rounded-full ${
                      showDetails
                        ? 'bg-blue-100 text-blue-600'
                        : 'text-gray-400 hover:bg-gray-100'
                    }`}
                    aria-label="Trip details"
                    aria-haspopup="true"
                    aria-expanded={showDetails}
                  >
                    <FontAwesomeIcon icon={faInfoCircle} />
                  </button>

                  {showDetails && (
                    <div className="absolute right-0 z-10 mt-1 w-64 bg-white rounded-lg shadow-lg border border-gray-200 p-3">
                      <div className="flex items-center justify-between mb-2">
                        <GentleTitle
                          level={4}
                          className="text-gray-800"
                        >
                          Journey Details
                        </GentleTitle>
                        <button
                          onClick={() => setShowDetails(false)}
                          className="text-gray-400 hover:text-gray-600 p-1"
                          aria-label="Close details"
                        >
                          <FontAwesomeIcon icon={faTimes} />
                        </button>
                      </div>

                      <div className="flex items-start mb-3">
                        {trip.organizer.avatar ? (
                          <img
                            src={trip.organizer.avatar}
                            alt={`${trip.organizer.name}'s avatar`}
                            className="w-8 h-8 rounded-full object-cover mr-2"
                          />
                        ) : (
                          <div
                            className="w-8 h-8 rounded-full flex items-center justify-center text-white mr-2"
                            style={{
                              backgroundColor: getResonanceColor(
                                trip.organizer.resonanceScore,
                              ),
                            }}
                          >
                            <FontAwesomeIcon icon={faUser} size="xs" />
                          </div>
                        )}
                        <div>
                          <p
                            className={`${fontClass} text-gray-700 font-medium`}
                          >
                            {trip.organizer.name}
                          </p>
                          <p
                            className={`${fontClass} text-gray-500 text-sm`}
                          >
                            Journey Organizer
                          </p>
                        </div>
                      </div>

                      <p
                        className={`${fontClass} text-gray-600 text-sm mb-3`}
                      >
                        Created: {formatDate(trip.createdAt)}
                      </p>

                      <div className="flex flex-wrap gap-1">
                        {trip.tags.map(tag => (
                          <span
                            key={tag}
                            className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {isTrollFlagged && (
              <div className="mt-3 p-2 bg-amber-50 rounded-lg">
                <div className="flex items-start">
                  <FontAwesomeIcon
                    icon={faExclamationTriangle}
                    className="text-amber-500 mt-1 mr-2"
                  />
                  <p
                    className={`${fontClass} text-amber-700 text-sm`}
                  >
                    This journey has been gently reviewed by our community
                    guardians
                  </p>
                </div>
              </div>
            )}

            <div className="mt-4 flex flex-wrap gap-4">
              <button
                onClick={handleInterest}
                className={`px-4 py-2 rounded-lg ${
                  trip.isLocked
                    ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                    : 'bg-blue-100 hover:bg-blue-200 text-blue-800'
                } flex items-center`}
                disabled={trip.isLocked}
                aria-disabled={trip.isLocked}
                aria-label={
                  trip.isLocked
                    ? 'Journey is locked'
                    : 'Show interest in this journey'
                }
              >
                {trip.isLocked ? (
                  <>
                    <FontAwesomeIcon
                      icon={faLock}
                      className="mr-2"
                    />
                    Journey Locked
                  </>
                ) : (
                  'Show Gentle Interest'
                )}
              </button>

              {voiceReadable && (
                <button
                  onClick={e => {
                    e.stopPropagation();
                    setVoiceReading(!voiceReading);
                  }}
                  className={`flex items-center px-4 py-2 rounded-lg ${
                    voiceReading
                      ? 'bg-blue-100 text-blue-600'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                  aria-label={
                    voiceReading
                      ? 'Stop reading journey details'
                      : 'Read journey details aloud'
                  }
                >
                  <FontAwesomeIcon
                    icon={faVolumeUp}
                    className="mr-2"
                  />
                  {voiceReading ? 'Reading...' : 'Read Journey'}
                </button>
              )}

              <button
                onClick={e => {
                  e.stopPropagation();
                  toggleExpand();
                }}
                className="hidden md:flex items-center px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-600 rounded-lg"
                aria-label={
                  isExpanded
                    ? 'Show less journey details'
                    : 'Show more journey details'
                }
              >
                <FontAwesomeIcon
                  icon={isExpanded ? faChevronUp : faChevronDown}
                  className="mr-2"
                />
                {isExpanded ? 'Less' : 'More'}
              </button>
            </div>
          </div>

          {(isExpanded || voiceReading) && (
            <div
              id={`trip-content-${trip.id}`}
              className={`${fontClass} pt-4 border-t border-gray-100`}
              aria-live={voiceReading ? 'polite' : 'off'}
            >
              <div
                className={`prose max-w-none ${
                  isDyslexic ? 'prose-dyslexia' : 'prose-gray'
                } ${isTrollFlagged ? 'text-amber-700' : 'text-gray-700'}`}
              >
                {isTrollFlagged
                  ? 'This journey description is being gently reviewed for kindness'
                  : trip.description}
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                {trip.tags.map(tag => (
                  <span
                    key={tag}
                    className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          )}

          {isVoiceActive && voiceReadable && !isExpanded && !voiceReading && (
            <div className="mt-3 p-2 bg-blue-50 rounded-lg border border-blue-200 text-sm">
              <p className={`${fontClass} text-blue-700`}>
                Say "read details" to hear this journey, or "show more" to
                see details
              </p>
            </div>
          )}

          {isBelowUserResonance && (
            <div className="mt-3 p-2 bg-blue-50 rounded-lg border border-blue-200 text-sm">
              <p className={`${fontClass} text-blue-700`}>
                Note: This journey&apos;s resonance is below your current
                level.
                <button
                  onClick={e => {
                    e.stopPropagation();
                    if (typeof window !== 'undefined') {
                      (window as any).voiceFirst?.activate?.('Ch@');
                    }
                  }}
                  className="ml-1 text-blue-600 hover:text-blue-800 underline"
                >
                  Ask Ch@ about resonance matching.
                </button>
              </p>
            </div>
          )}
        </EmotionalCard>
      </CalmSection>
    </div>
  );
};

export default TripCard;
