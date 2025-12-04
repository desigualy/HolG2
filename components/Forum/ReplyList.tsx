// components/Forum/ReplyList.tsx
import React, { useState, useEffect, useCallback } from 'react';
import { useTrollScan } from '@/hooks/useTrollScan';
import useVoiceNav from '@/hooks/accessibility/useVoiceNav';
import { useEmotionalResonance } from '@/hooks/emotional/useEmotionalResonance';
import { useDyslexiaFont } from '@/hooks/accessibility/useDyslexiaFont';
import { CalmSection, EmotionalCard } from '../ui';
import GentleTitle from '../ui/GentleTitle';
import ResonanceIndicator from '../ui/ResonanceIndicator';
import Troll from '@/agents/Troll';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faUser,
  faClock,
  faExclamationTriangle,
  faEllipsisV,
  faHeart,
  faReply,
  faSpinner,
  faChevronDown,
  faChevronUp,
  faVolumeUp,
} from '@fortawesome/free-solid-svg-icons';
import { formatDistanceToNow } from 'date-fns';

interface Author {
  id: string;
  name: string;
  avatar?: string;
  resonanceScore: number;
}

interface Reply {
  id: string;
  author: Author;
  content: string;
  timestamp: string;
  resonanceScore: number;
  isStaff?: boolean;
  isOriginalPoster?: boolean;
  likes: number;
  liked?: boolean;
}

interface ReplyListProps {
  replies: Reply[];
  topicId: string;
  onReplySelect?: (replyId: string) => void;
  onLike?: (replyId: string) => void;
  isLoading?: boolean;
  error?: string | null;
  currentUserId?: string;
}

const ReplyList: React.FC<ReplyListProps> = ({
  replies = [],
  topicId,
  onReplySelect,
  onLike,
  isLoading = false,
  error = null,
  currentUserId,
}) => {
  const { isDyslexic } = useDyslexiaFont();
  const { currentResonance } = useEmotionalResonance();

  // useVoiceNav returns: { isVoiceActive, setIsVoiceActive, registerCommand, unregisterCommand, processCommand }
  const { isVoiceActive, registerCommand, unregisterCommand } = useVoiceNav();

  // TrollScan – cast to any so we can use initiateScan / trollFlags / scanComplete without TS getting in the way
  const trollScan = useTrollScan() as any;
  const initiateScan: ((content: string[]) => void) | undefined =
    trollScan?.initiateScan;
  const trollFlags: Record<string, any> = trollScan?.trollFlags ?? {};
  const scanComplete: boolean = !!trollScan?.scanComplete;

  const [filteredReplies, setFilteredReplies] = useState<Reply[]>([]);
  const [expandedReply, setExpandedReply] = useState<string | null>(null);
  const [resonanceFilter, setResonanceFilter] = useState(0.4);
  const [voiceReading, setVoiceReading] = useState<string | null>(null);

  const fontClass = isDyslexic
    ? 'font-opendyslexic leading-relaxed'
    : 'font-sans';

  // Filter and sort replies based on resonance
  const processReplies = useCallback(() => {
    return [...replies]
      .filter(reply => reply.resonanceScore >= resonanceFilter)
      .sort((a, b) => {
        // Prioritize staff and OP replies
        if (a.isStaff && !b.isStaff) return -1;
        if (!a.isStaff && b.isStaff) return 1;
        if (a.isOriginalPoster && !b.isOriginalPoster) return -1;
        if (!a.isOriginalPoster && b.isOriginalPoster) return 1;

        // Then by resonance score
        return b.resonanceScore - a.resonanceScore;
      });
  }, [replies, resonanceFilter]);

  // Initialize Troll scanning
  useEffect(() => {
    if (!initiateScan || replies.length === 0) return;
    const contentToScan = replies.map(reply => reply.content);
    initiateScan(contentToScan);
  }, [replies, initiateScan]);

  // Update filtered replies when replies or filter changes
  useEffect(() => {
    setFilteredReplies(processReplies());
  }, [replies, resonanceFilter, processReplies]);

  // Set up voice commands
  useEffect(() => {
    if (!registerCommand || !unregisterCommand) return;

    const commands: Record<string, () => void> = {
      'read replies': () => {
        if (filteredReplies.length > 0) {
          setVoiceReading(filteredReplies[0].id);
        }
      },
      'next reply': () => {
        if (voiceReading && filteredReplies.length > 1) {
          const currentIndex = filteredReplies.findIndex(
            r => r.id === voiceReading,
          );
          const nextIndex = (currentIndex + 1) % filteredReplies.length;
          setVoiceReading(filteredReplies[nextIndex].id);
        }
      },
      'previous reply': () => {
        if (voiceReading && filteredReplies.length > 1) {
          const currentIndex = filteredReplies.findIndex(
            r => r.id === voiceReading,
          );
          const prevIndex =
            (currentIndex - 1 + filteredReplies.length) %
            filteredReplies.length;
          setVoiceReading(filteredReplies[prevIndex].id);
        }
      },
      'stop reading': () => setVoiceReading(null),
    };

    Object.entries(commands).forEach(([name, handler]) => {
      registerCommand(name, handler);
    });

    return () => {
      Object.keys(commands).forEach(name => {
        unregisterCommand(name);
      });
    };
  }, [registerCommand, unregisterCommand, filteredReplies, voiceReading]);

  const handleToggleExpand = (replyId: string) => {
    setExpandedReply(expandedReply === replyId ? null : replyId);
  };

  const handleLike = (replyId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    onLike?.(replyId);
  };

  const handleReplySelect = (replyId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    onReplySelect?.(replyId);
  };

  const getResonanceColor = (score: number) => {
    const hue = Math.round(score * 120); // 0 (red) to 120 (green)
    return `hsl(${hue}, 70%, 85%)`;
  };

  const formatTimestamp = (timestamp: string) => {
    return formatDistanceToNow(new Date(timestamp), { addSuffix: true });
  };

  // ERROR STATE
  if (error) {
    return (
      <CalmSection title="Reply error" aria-live="assertive">
        <EmotionalCard
          variant={'warning' as any}
          className="my-6"
        >
          <div className="flex items-start">
            <FontAwesomeIcon
              icon={faExclamationTriangle}
              className="text-amber-500 text-xl mt-1 mr-3"
            />
            <div>
              <GentleTitle level={3} className="text-amber-800">
                Gentle Interruption
              </GentleTitle>
              <p className={`${fontClass} text-amber-700`}>{error}</p>
            </div>
          </div>
        </EmotionalCard>
      </CalmSection>
    );
  }

  // LOADING STATE
  if (isLoading) {
    return (
      <CalmSection title="Loading replies" aria-live="polite">
        <div className="py-12 flex flex-col items-center">
          <FontAwesomeIcon
            icon={faSpinner}
            spin
            className="text-blue-400 text-3xl mb-4"
            aria-hidden="true"
          />
          <p className={`${fontClass} text-gray-600`}>
            Gathering community thoughts with care...
          </p>
        </div>
      </CalmSection>
    );
  }

  // FILTERED OUT BY RESONANCE
  if (filteredReplies.length === 0 && replies.length > 0) {
    return (
      <CalmSection title="Resonance filter" aria-live="polite">
        <div className="py-8 text-center">
          <GentleTitle level={3} className="text-gray-700 mb-4">
            Gentle Resonance Filter
          </GentleTitle>
          <p className={`${fontClass} text-gray-600 mb-6`}>
            No replies match your current resonance level.
            <br />
            Try lowering the filter to see more community thoughts.
          </p>
          <div className="flex justify-center">
            <button
              onClick={() =>
                setResonanceFilter(Math.max(0.1, resonanceFilter - 0.1))
              }
              className="px-4 py-2 bg-blue-100 hover:bg-blue-200 text-blue-800 rounded-lg flex items-center"
            >
              <FontAwesomeIcon icon={faChevronDown} className="mr-2" />
              Lower Resonance Filter
            </button>
          </div>
        </div>
      </CalmSection>
    );
  }

  // NO REPLIES AT ALL
  if (filteredReplies.length === 0) {
    return (
      <CalmSection title="Replies" aria-live="polite">
        <div className="py-12 text-center">
          <GentleTitle level={3} className="text-gray-700 mb-4">
            Quiet Space
          </GentleTitle>
          <p className={`${fontClass} text-gray-600`}>
            No thoughts have been shared yet. Be the first to add your gentle
            perspective.
          </p>
        </div>
      </CalmSection>
    );
  }

  return (
    <CalmSection
      title="Replies"
      aria-label="Replies"
    >
      <div className="pb-6">
        <div className="flex flex-wrap items-center justify-between mb-6">
          <div className="flex items-center mb-3 sm:mb-0">
            <GentleTitle level={2}>
              Community Thoughts
            </GentleTitle>
            <span className="ml-3 px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm">
              {filteredReplies.length}{' '}
              {filteredReplies.length === 1 ? 'reply' : 'replies'}
            </span>
          </div>

          <div className="flex items-center">
            <label
              htmlFor="resonance-filter"
              className={`mr-3 ${fontClass} text-gray-700`}
            >
              Resonance:
            </label>
            <div className="flex items-center bg-gray-100 rounded-full pl-3">
              <ResonanceIndicator
                {...({
                  level: resonanceFilter,
                  size: 'small',
                } as any)}
              />
              <input
                id="resonance-filter"
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={resonanceFilter}
                onChange={e =>
                  setResonanceFilter(parseFloat(e.target.value))
                }
                className="ml-2 w-24 sm:w-32"
                aria-label="Adjust resonance filter level"
              />
              <span className="mx-3 text-sm text-gray-600 w-8">
                {Math.round(resonanceFilter * 100)}%
              </span>
            </div>
          </div>
        </div>

        {isVoiceActive && voiceReading && (
          <div className="mb-4 p-3 bg-blue-50 rounded-lg border border-blue-200 flex items-center">
            <FontAwesomeIcon
              icon={faVolumeUp}
              className="text-blue-500 mr-2"
            />
            <p className={`${fontClass} text-blue-700`}>
              Reading reply. Say &quot;next reply&quot;, &quot;previous
              reply&quot;, or &quot;stop reading&quot;
            </p>
          </div>
        )}

        <ul className="space-y-4">
          {filteredReplies.map(reply => {
            const flag = trollFlags[reply.content];
            const isTrollFlagged = !!flag && flag.severity > 0.4;
            const isCurrentUsers = currentUserId === reply.author.id;
            const isExpanded =
              expandedReply === reply.id || voiceReading === reply.id;

            return (
              <li
                key={reply.id}
                id={`reply-${reply.id}`}
                aria-labelledby={`reply-author-${reply.id}`}
                aria-describedby={`reply-content-${reply.id}`}
              >
                <EmotionalCard
                  className={`overflow-hidden transition-all duration-300 ${
                    isExpanded ? 'border-blue-300' : 'border-gray-200'
                  } ${isTrollFlagged ? 'border-l-4 border-l-amber-500' : ''}`}
                  variant={
                    isTrollFlagged
                      ? ('warning' as any)
                      : ('neutral' as any)
                  }
                >
                  <div
                    className={`cursor-pointer ${
                      isExpanded ? 'pb-3' : ''
                    }`}
                    onClick={() => handleToggleExpand(reply.id)}
                    aria-expanded={isExpanded}
                    aria-controls={`reply-content-${reply.id}`}
                  >
                    <div className="flex items-start">
                      {/* Author avatar */}
                      <div className="mr-3">
                        {reply.author.avatar ? (
                          <img
                            src={reply.author.avatar}
                            alt={`${reply.author.name}'s avatar`}
                            className="w-10 h-10 rounded-full object-cover border-2 border-white shadow"
                          />
                        ) : (
                          <div
                            className="w-10 h-10 rounded-full flex items-center justify-center text-white"
                            style={{
                              backgroundColor: getResonanceColor(
                                reply.author.resonanceScore,
                              ),
                            }}
                          >
                            <FontAwesomeIcon icon={faUser} />
                          </div>
                        )}
                      </div>

                      {/* Author info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-baseline">
                          <div
                            id={`reply-author-${reply.id}`}
                            className="mr-2 truncate"
                          >
                            <GentleTitle level={3}>
                              {reply.author.name}
                            </GentleTitle>
                          </div>

                          {reply.isStaff && (
                            <span className="px-2 py-0.5 bg-blue-100 text-blue-800 text-xs rounded-full mr-2">
                              Staff
                            </span>
                          )}

                          {reply.isOriginalPoster && (
                            <span className="px-2 py-0.5 bg-green-100 text-green-800 text-xs rounded-full mr-2">
                              OP
                            </span>
                          )}

                          {isCurrentUsers && (
                            <span className="px-2 py-0.5 bg-purple-100 text-purple-800 text-xs rounded-full">
                              You
                            </span>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center text-sm text-gray-500 mt-1">
                          <span className="flex items-center mr-3">
                            <FontAwesomeIcon
                              icon={faClock}
                              className="mr-1"
                            />
                            {formatTimestamp(reply.timestamp)}
                          </span>

                          <span className="flex items-center">
                            <span className="mr-1 inline-flex">
                              <ResonanceIndicator
                                {...({
                                  level: reply.resonanceScore,
                                  size: 'compact',
                                } as any)}
                              />
                            </span>
                            {Math.round(reply.resonanceScore * 100)}%
                            resonance
                          </span>
                        </div>
                      </div>

                      <div className="flex items-start">
                        <button
                          onClick={e => handleLike(reply.id, e)}
                          className={`flex items-center mx-1 px-2 py-1 rounded ${
                            reply.liked
                              ? 'text-red-500 bg-red-50'
                              : 'text-gray-500 hover:bg-gray-100'
                          }`}
                          aria-label={
                            reply.liked
                              ? 'Unlike this reply'
                              : 'Like this reply'
                          }
                        >
                          <FontAwesomeIcon
                            icon={faHeart}
                            className="mr-1"
                          />
                          <span>{reply.likes}</span>
                        </button>

                        <button
                          onClick={() => handleToggleExpand(reply.id)}
                          className="ml-2 text-gray-400 hover:text-gray-600 p-1"
                          aria-label={
                            isExpanded ? 'Collapse reply' : 'Expand reply'
                          }
                        >
                          <FontAwesomeIcon
                            icon={
                              isExpanded ? faChevronUp : faChevronDown
                            }
                          />
                        </button>
                      </div>
                    </div>
                  </div>

                  <div
                    id={`reply-content-${reply.id}`}
                    className={`${fontClass} ${
                      isExpanded ? 'block' : 'hidden'
                    } pt-3 border-t border-gray-100`}
                    aria-live={voiceReading === reply.id ? 'polite' : 'off'}
                  >
                    {isTrollFlagged && (
                      <div className="mb-3 p-3 bg-amber-50 rounded-lg">
                        <div className="flex items-start">
                          <FontAwesomeIcon
                            icon={faExclamationTriangle}
                            className="text-amber-500 mt-1 mr-3"
                          />
                          <div>
                            <GentleTitle
                              level={4}
                              className="text-amber-800"
                            >
                              Gentle Notice
                            </GentleTitle>
                            <p className="text-amber-700">
                              {flag?.message ??
                                'This thought has been gently flagged by our community guardians. It may not align with our kindness standards.'}
                            </p>
                          </div>
                        </div>
                      </div>
                    )}

                    <div
                      className={`prose max-w-none ${
                        isDyslexic ? 'prose-dyslexia' : 'prose-gray'
                      }`}
                      dangerouslySetInnerHTML={{ __html: reply.content }}
                    />

                    <div className="flex flex-wrap gap-3 mt-4 pt-3 border-t border-gray-100">
                      <button
                        onClick={e => handleReplySelect(reply.id, e)}
                        className="px-4 py-2 bg-blue-100 hover:bg-blue-200 text-blue-800 rounded-lg flex items-center"
                      >
                        <FontAwesomeIcon
                          icon={faReply}
                          className="mr-2"
                        />
                        Reply
                      </button>

                      {voiceReading !== reply.id ? (
                        <button
                          onClick={() => setVoiceReading(reply.id)}
                          className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg flex items-center"
                        >
                          <FontAwesomeIcon
                            icon={faVolumeUp}
                            className="mr-2"
                          />
                          Read Aloud
                        </button>
                      ) : (
                        <button
                          onClick={() => setVoiceReading(null)}
                          className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg flex items-center"
                        >
                          Stop Reading
                        </button>
                      )}
                    </div>
                  </div>
                </EmotionalCard>
              </li>
            );
          })}
        </ul>

        {scanComplete && (
          <div className="mt-6 text-center text-sm text-gray-500">
            <p className={fontClass}>
              Protected by Troll agent • All thoughts scanned for kindness
            </p>
          </div>
        )}
      </div>
    </CalmSection>
  );
};

export default ReplyList;
