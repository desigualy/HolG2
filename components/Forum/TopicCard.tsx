// components/Forum/TopicCard.tsx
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
  faUser,
  faComment,
  faClock,
  faHeart,
  faBookmark,
  faEllipsisV,
  faExclamationTriangle,
  faLock,
  faVolumeUp,
} from '@fortawesome/free-solid-svg-icons';
import { formatDistanceToNow } from 'date-fns';

interface Author {
  id: string;
  name: string;
  avatar?: string;
  resonanceScore: number;
  isStaff?: boolean;
}

interface Topic {
  id: string;
  title: string;
  author: Author;
  contentPreview: string;
  timestamp: string;
  replyCount: number;
  likeCount: number;
  liked?: boolean;
  bookmarked?: boolean;
  isLocked?: boolean;
  isPinned?: boolean;
  resonanceScore: number;
  tags?: string[];
  sponsoredTrip?: boolean;
  lastActivity?: string;
}

interface TopicCardProps {
  topic: Topic;
  onSelect?: (topicId: string) => void;
  onLike?: (topicId: string) => void;
  onBookmark?: (topicId: string) => void;
  onMenuAction?: (action: string, topicId: string) => void;
  className?: string;
  showFullContent?: boolean;
  voiceReadable?: boolean;
}

const TopicCard: React.FC<TopicCardProps> = ({
  topic,
  onSelect,
  onLike,
  onBookmark,
  onMenuAction,
  className = '',
  showFullContent = false,
  voiceReadable = false,
}) => {
  const { isDyslexic } = useDyslexiaFont();
  const { currentResonance } = useEmotionalResonance();

  // useVoiceNav returns: { isVoiceActive, setIsVoiceActive, registerCommand, unregisterCommand, processCommand }
  const { isVoiceActive, registerCommand, unregisterCommand } = useVoiceNav();

  // TrollScan – cast to any so we can use initiateScan / trollFlags while TS stays out of the way
  const trollScan = useTrollScan() as any;
  const initiateScan: ((content: string[]) => void) | undefined =
    trollScan?.initiateScan;
  const trollFlags: Record<string, boolean> = trollScan?.trollFlags ?? {};

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isExpanded, setIsExpanded] = useState(showFullContent);
  const [voiceReading, setVoiceReading] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const fontClass = isDyslexic
    ? 'font-opendyslexic leading-relaxed'
    : 'font-sans';

  // Scan topic content with Troll agent (if supported)
  useEffect(() => {
    if (!initiateScan) return;
    initiateScan([topic.title, topic.contentPreview]);
  }, [topic.title, topic.contentPreview, initiateScan]);

  // Set up voice commands
  useEffect(() => {
    if (!voiceReadable) return;

    const commands: Record<string, () => void> = {
      'open topic': () => onSelect?.(topic.id),
      'like topic': () => onLike?.(topic.id),
      'bookmark topic': () => onBookmark?.(topic.id),
      'read topic': () => setVoiceReading(true),
      'stop reading': () => setVoiceReading(false),
      'expand topic': () => setIsExpanded(true),
      'collapse topic': () => setIsExpanded(false),
    };

    Object.entries(commands).forEach(([command, action]) => {
      registerCommand(command, action);
    });

    return () => {
      Object.keys(commands).forEach(command => {
        unregisterCommand(command);
      });
    };
  }, [voiceReadable, registerCommand, unregisterCommand, onSelect, onLike, onBookmark, topic.id]);

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
    };

    if (isMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isMenuOpen]);

  // Close menu on Escape key
  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsMenuOpen(false);
    };

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, []);

  const handleSelect = () => {
    if (topic.isLocked) return;
    onSelect?.(topic.id);
  };

  const handleLike = (e: React.MouseEvent) => {
    e.stopPropagation();
    onLike?.(topic.id);
  };

  const handleBookmark = (e: React.MouseEvent) => {
    e.stopPropagation();
    onBookmark?.(topic.id);
  };

  const toggleMenu = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsMenuOpen(!isMenuOpen);
  };

  const handleMenuAction = (action: string) => {
    setIsMenuOpen(false);
    onMenuAction?.(action, topic.id);
  };

  const toggleExpand = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    setIsExpanded(!isExpanded);
  };

  const formatTimestamp = (timestamp: string) => {
    return formatDistanceToNow(new Date(timestamp), { addSuffix: true });
  };

  const getResonanceColor = (score: number) => {
    const hue = Math.round(score * 120); // 0 (red) to 120 (green)
    return `hsl(${hue}, 70%, 85%)`;
  };

  const isTrollFlagged =
    !!trollFlags[topic.title] || !!trollFlags[topic.contentPreview];
  const resonanceMatch = topic.resonanceScore >= currentResonance - 0.2;

  return (
    <div className={`${className} ${!resonanceMatch ? 'opacity-75' : ''}`}>
      <CalmSection
        title={topic.title}
        aria-labelledby={`topic-title-${topic.id}`}
      >
        <EmotionalCard
          // TS type is narrower than what we actually use – assert to keep runtime behaviour
          variant={isTrollFlagged ? ('warning' as any) : ('neutral' as any)}
          className={`overflow-hidden transition-all duration-300 ${
            isExpanded ? 'border-blue-300' : 'border-gray-200'
          } ${topic.isLocked ? 'border-l-4 border-l-amber-500' : ''} ${
            !resonanceMatch ? 'bg-gray-50' : ''
          }`}
        >
          <div
            className={`cursor-pointer ${isExpanded ? 'pb-4' : ''}`}
            aria-expanded={isExpanded}
            aria-controls={`topic-content-${topic.id}`}
            onClick={handleSelect}
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  <div
                    id={`topic-title-${topic.id}`}
                    className="flex items-center gap-2"
                  >
                    <GentleTitle
                      level={3}
                      className={`mr-2 ${fontClass} ${
                        topic.isLocked ? 'text-gray-500' : 'text-gray-800'
                      }`}
                    >
                      {topic.title}
                    </GentleTitle>
                  </div>

                  {topic.sponsoredTrip && <SponsoredTripBadge />}

                  {topic.isPinned && (
                    <span className="px-2 py-1 bg-yellow-100 text-yellow-800 text-xs rounded-full">
                      Pinned
                    </span>
                  )}

                  {topic.isLocked && (
                    <span className="px-2 py-1 bg-gray-100 text-gray-800 text-xs rounded-full flex items-center">
                      <FontAwesomeIcon icon={faLock} className="mr-1" />
                      Locked
                    </span>
                  )}
                </div>

                {isTrollFlagged && (
                  <div className="mb-3 p-2 bg-amber-50 rounded-lg">
                    <div className="flex items-start">
                      <FontAwesomeIcon
                        icon={faExclamationTriangle}
                        className="text-amber-500 mt-1 mr-2"
                      />
                      <p className={`${fontClass} text-amber-700 text-sm`}>
                        This topic has been gently reviewed by our community
                        guardians
                      </p>
                    </div>
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-3 text-sm text-gray-600">
                  <div className="flex items-center">
                    {topic.author.avatar ? (
                      <img
                        src={topic.author.avatar}
                        alt={`${topic.author.name}'s avatar`}
                        className="w-6 h-6 rounded-full object-cover mr-2"
                      />
                    ) : (
                      <div
                        className="w-6 h-6 rounded-full flex items-center justify-center text-white mr-2"
                        style={{
                          backgroundColor: getResonanceColor(
                            topic.author.resonanceScore,
                          ),
                        }}
                      >
                        <FontAwesomeIcon icon={faUser} size="xs" />
                      </div>
                    )}
                    <span className={fontClass}>{topic.author.name}</span>
                    {topic.author.isStaff && (
                      <span className="ml-2 px-1.5 py-0.5 bg-blue-100 text-blue-800 text-xs rounded">
                        Staff
                      </span>
                    )}
                  </div>

                  <div className="flex items-center">
                    <FontAwesomeIcon
                      icon={faClock}
                      className="mr-1.5 text-gray-500"
                    />
                    <span className={fontClass}>
                      {formatTimestamp(topic.timestamp)}
                    </span>
                  </div>

                  {topic.lastActivity && (
                    <div className="hidden md:flex items-center">
                      <FontAwesomeIcon
                        icon={faComment}
                        className="mr-1.5 text-gray-500 transform -scale-x-100"
                      />
                      <span className={fontClass}>
                        Active {formatTimestamp(topic.lastActivity)}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <ResonanceIndicator
                  size="small"
                  aria-label={`Resonance score: ${Math.round(
                    topic.resonanceScore * 100,
                  )}%`}
                />

                <button
                  onClick={handleBookmark}
                  className={`p-2 rounded-full ${
                    topic.bookmarked
                      ? 'text-amber-500 bg-amber-50'
                      : 'text-gray-400 hover:bg-gray-100'
                  }`}
                  aria-label={
                    topic.bookmarked ? 'Remove bookmark' : 'Bookmark topic'
                  }
                >
                  <FontAwesomeIcon icon={faBookmark} />
                </button>

                <div className="relative" ref={menuRef}>
                  <button
                    onClick={toggleMenu}
                    className="p-2 text-gray-400 hover:bg-gray-100 rounded-full"
                    aria-label="Topic options"
                    aria-haspopup="true"
                    aria-expanded={isMenuOpen}
                  >
                    <FontAwesomeIcon icon={faEllipsisV} />
                  </button>

                  {isMenuOpen && (
                    <div className="absolute right-0 z-10 mt-1 w-48 bg-white rounded-md shadow-lg border border-gray-200">
                      <div className="py-1">
                        <button
                          onClick={() => handleMenuAction('share')}
                          className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                        >
                          Share
                        </button>
                        <button
                          onClick={() => handleMenuAction('report')}
                          className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                        >
                          Report
                        </button>
                        {topic.isPinned && (
                          <button
                            onClick={() => handleMenuAction('unpin')}
                            className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                          >
                            Unpin
                          </button>
                        )}
                        {!topic.isPinned && (
                          <button
                            onClick={() => handleMenuAction('pin')}
                            className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                          >
                            Pin
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-4">
              <button
                onClick={handleLike}
                className={`flex items-center px-3 py-1 rounded-full ${
                  topic.liked
                    ? 'text-red-500 bg-red-50'
                    : 'text-gray-500 hover:bg-gray-100'
                }`}
                aria-label={topic.liked ? 'Unlike topic' : 'Like topic'}
              >
                <FontAwesomeIcon icon={faHeart} className="mr-1.5" />
                <span className={fontClass}>{topic.likeCount}</span>
              </button>

              <div className="flex items-center px-3 py-1 rounded-full text-gray-500 bg-gray-50">
                <FontAwesomeIcon
                  icon={faComment}
                  className="mr-1.5 transform -scale-x-100"
                />
                <span className={fontClass}>
                  {topic.replyCount}{' '}
                  {topic.replyCount === 1 ? 'reply' : 'replies'}
                </span>
              </div>

              {voiceReadable && (
                <button
                  onClick={e => {
                    e.stopPropagation();
                    setVoiceReading(!voiceReading);
                  }}
                  className={`flex items-center px-3 py-1 rounded-full ${
                    voiceReading
                      ? 'text-blue-500 bg-blue-50'
                      : 'text-gray-500 hover:bg-gray-100'
                  }`}
                  aria-label={
                    voiceReading ? 'Stop reading' : 'Read topic aloud'
                  }
                >
                  <FontAwesomeIcon
                    icon={faVolumeUp}
                    className="mr-1.5"
                  />
                  <span className={fontClass}>
                    {voiceReading ? 'Reading' : 'Read'}
                  </span>
                </button>
              )}

              {topic.tags && topic.tags.length > 0 && (
                <div className="hidden md:flex flex-wrap gap-2 ml-auto">
                  {topic.tags.map(tag => (
                    <span
                      key={tag}
                      className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          {(isExpanded || voiceReading) && (
            <div
              id={`topic-content-${topic.id}`}
              className={`${fontClass} pt-4 border-t border-gray-100`}
              aria-live={voiceReading ? 'polite' : 'off'}
            >
              <p
                className={`text-gray-700 mb-3 ${
                  isTrollFlagged
                    ? 'text-amber-700 bg-amber-50 p-3 rounded-lg'
                    : ''
                }`}
              >
                {topic.contentPreview}
              </p>

              <div className="flex flex-wrap gap-3">
                <button
                  onClick={toggleExpand}
                  className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg"
                >
                  {isExpanded ? 'Show Less' : 'Show More'}
                </button>

                <button
                  onClick={e => {
                    e.stopPropagation();
                    onSelect?.(topic.id);
                  }}
                  className="px-4 py-2 bg-blue-100 hover:bg-blue-200 text-blue-800 rounded-lg"
                  disabled={topic.isLocked}
                  aria-disabled={topic.isLocked}
                >
                  {topic.isLocked ? 'Topic Locked' : 'Join Conversation'}
                </button>
              </div>
            </div>
          )}

          {isVoiceActive &&
            voiceReadable &&
            !isExpanded &&
            !voiceReading && (
              <div className="mt-3 p-2 bg-blue-50 rounded-lg border border-blue-200 text-sm">
                <p className={`${fontClass} text-blue-700`}>
                  Say &quot;read topic&quot; to hear this, or &quot;expand
                  topic&quot; to see more
                </p>
              </div>
            )}
        </EmotionalCard>
      </CalmSection>
    </div>
  );
};

export default TopicCard;
