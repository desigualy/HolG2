// components/chat/MessageList.tsx
'use client';

import React, { useEffect, useRef, useState, useCallback } from 'react';
import { FiChevronDown, FiAlertCircle, FiVolume2, FiClock } from 'react-icons/fi';
import { useEmotionalResonance } from '../../hooks/emotional/useEmotionalResonance';
import { useCognitiveLoad } from '../../hooks/cognitive/useCognitiveLoad';
import { useDyslexiaFont } from '../../hooks/accessibility/useDyslexiaFont';
import { useScrollPosition } from '../../hooks/accessibility/useScrollPosition';
import EmotionalCard from '../ui/EmotionalCard';
import DogsBodLoader from '../DogsBod-i/DogsBodLoader';
import HealMonitor from '../He@l/HealMonitor';
import ResonanceIndicator from '../ui/ResonanceIndicator';

interface Message {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp?: Date | string;
  error?: boolean;
  retryable?: boolean;
}

interface MessageListProps {
  messages: Message[];
  isLoading?: boolean;
  loadingMessage?: string;
  error?: string | null;
  onRetry?: (messageId: string) => void;
  onExpand?: (messageId: string) => void;
  onReadAloud?: (messageId: string) => void;
  className?: string;
  maxMessageLines?: number;
  enableEmotionalTones?: boolean;
}

const EMOTIONAL_COLORS = {
  calm: 'bg-calm-blue',
  anxious: 'bg-anxious-amber',
  excited: 'bg-excited-pink',
  focused: 'bg-focused-indigo',
};

// Utility to format timestamps safely
function formatTimestamp(timestamp?: Date | string): string | null {
  if (!timestamp) return null;

  try {
    const date = typeof timestamp === 'string' ? new Date(timestamp) : timestamp;
    if (Number.isNaN(date.getTime())) return null;

    return date.toLocaleTimeString(undefined, {
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return null;
  }
}

const MessageList: React.FC<MessageListProps> = ({
  messages,
  isLoading = false,
  loadingMessage = 'Ch@ is thinking…',
  error,
  onRetry,
  onExpand,
  onReadAloud,
  className,
  maxMessageLines = 8,
  enableEmotionalTones = true,
}) => {
  const listRef = useRef<HTMLDivElement | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const [autoScroll, setAutoScroll] = useState(true);
  const [expandedMessages, setExpandedMessages] = useState<Set<string>>(new Set());

  const { resonanceLevel, emotionalState } = useEmotionalResonance();
  const { reduceLoad } = useCognitiveLoad();
  const dyslexiaFontEnabled = useDyslexiaFont();
  const scrollPosition = useScrollPosition(listRef);

  // Auto-scroll to bottom when new messages arrive and autoScroll is enabled
  useEffect(() => {
    if (autoScroll && messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, autoScroll]);

  // Check if user has scrolled up
  useEffect(() => {
    if (!listRef.current) return;

    const { scrollTop, scrollHeight, clientHeight } = listRef.current;
    const atBottom = scrollHeight - scrollTop <= clientHeight + 100;

    setAutoScroll(prev => {
      // If user scrolls up, pause auto-scroll
      if (!atBottom && prev) {
        return false;
      }

      // If user scrolls to bottom, resume auto-scroll
      if (atBottom && !prev) {
        return true;
      }

      return prev;
    });
  }, [scrollPosition]);

  // Handle message expansion
  const handleExpand = useCallback(
    (messageId: string) => {
      const newSet = new Set(expandedMessages);
      newSet.add(messageId);
      setExpandedMessages(newSet);

      if (onExpand) {
        onExpand(messageId);
      }

      reduceLoad(0.05);
    },
    [expandedMessages, onExpand, reduceLoad],
  );

  // Handle read aloud
  const handleReadAloud = useCallback(
    (messageId: string) => {
      if (onReadAloud) {
        onReadAloud(messageId);
      }
      reduceLoad(0.03);
    },
    [onReadAloud, reduceLoad],
  );

  // Calculate if message needs truncation
  const needsTruncation = (content: string, isExpanded: boolean) => {
    if (isExpanded) return false;

    const lineCount = content.split('\n').length;
    if (lineCount > maxMessageLines) return true;

    const avgLineLength = content.length / lineCount;
    return avgLineLength > 120;
  };

  // Determine emotional card styles
  const getEmotionalClasses = () => {
    if (!enableEmotionalTones) return '';

    switch (emotionalState) {
      case 'calm':
        return 'bg-calm-blue/5 border-calm-blue/40';
      case 'anxious':
        return 'bg-anxious-amber/5 border-anxious-amber/40';
      case 'excited':
        return 'bg-excited-pink/5 border-excited-pink/40';
      case 'focused':
        return 'bg-focused-indigo/5 border-focused-indigo/40';
      default:
        return '';
    }
  };

  return (
    <div className={['relative flex h-full flex-col', className || ''].join(' ').trim()}>
      {/* Header / status row */}
      <div className="mb-2 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <ResonanceIndicator level={resonanceLevel} />
          <span className="text-xs text-gray-500">
            Emotional resonance tracking is{' '}
            <span className="font-medium text-emerald-600">
              {emotionalState || 'neutral'}
            </span>
          </span>
        </div>

        <HealMonitor />
      </div>

      {/* Scrollable list */}
      <div
        ref={listRef}
        className="relative flex-1 space-y-3 overflow-y-auto rounded-2xl border border-gray-100 bg-white/70 p-3 shadow-inner shadow-gray-100 backdrop-blur"
      >
        {messages.map(message => {
          const isExpanded = expandedMessages.has(message.id);
          const truncated = needsTruncation(message.content, isExpanded);
          const timestampLabel = formatTimestamp(message.timestamp);

          const baseBubbleClasses =
            message.role === 'user'
              ? 'ml-auto bg-emerald-600 text-white'
              : message.role === 'assistant'
              ? 'mr-auto bg-white text-gray-900 border border-emerald-100'
              : 'mx-auto bg-gray-50 text-gray-600 border border-gray-100';

          const emotionalClasses =
            message.role === 'assistant' && enableEmotionalTones ? getEmotionalClasses() : '';

          return (
            <div key={message.id} className="flex flex-col gap-1">
              <EmotionalCard
                emotion={message.role === 'user' ? 'user' : emotionalState || 'neutral'}
                intensity={resonanceLevel}
                className={[
                  'inline-flex max-w-[80%] flex-col rounded-2xl px-3 py-2 text-sm shadow-sm transition-shadow',
                  baseBubbleClasses,
                  emotionalClasses,
                  dyslexiaFontEnabled ? 'dyslexia-font' : '',
                ]
                  .join(' ')
                  .trim()}
              >
                <div className="whitespace-pre-wrap break-words">
                  {truncated ? (
                    <>
                      {message.content.split('\n').slice(0, maxMessageLines).join('\n')}
                      {'\n'}
                      <button
                        type="button"
                        onClick={() => handleExpand(message.id)}
                        className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-emerald-100 underline underline-offset-2 hover:text-white"
                      >
                        <FiChevronDown className="h-3 w-3" />
                        Read more
                      </button>
                    </>
                  ) : (
                    message.content
                  )}
                </div>

                {timestampLabel && (
                  <div className="mt-1 flex items-center gap-1 text-[10px] opacity-70">
                    <FiClock className="h-3 w-3" />
                    <span>{timestampLabel}</span>
                  </div>
                )}

                {message.error && (
                  <div className="mt-2 flex items-center justify-between gap-2 rounded-lg bg-red-50/80 px-2 py-1 text-[11px] text-red-700">
                    <div className="flex items-center gap-1.5">
                      <FiAlertCircle className="h-3 w-3" />
                      <span>Something went wrong processing this message.</span>
                    </div>
                    {message.retryable && onRetry && (
                      <button
                        type="button"
                        onClick={() => onRetry(message.id)}
                        className="rounded-full bg-red-600 px-2 py-0.5 text-[10px] font-semibold text-white hover:bg-red-700"
                      >
                        Retry
                      </button>
                    )}
                  </div>
                )}

                {message.role === 'assistant' && onReadAloud && (
                  <button
                    type="button"
                    onClick={() => handleReadAloud(message.id)}
                    className="mt-1 inline-flex items-center gap-1 text-[11px] text-emerald-100 hover:text-white"
                  >
                    <FiVolume2 className="h-3 w-3" />
                    <span>Read aloud</span>
                  </button>
                )}
              </EmotionalCard>
            </div>
          );
        })}

        {isLoading && (
          <div className="mt-2 flex items-center justify-center gap-2 rounded-xl bg-emerald-50/80 px-3 py-2 text-xs text-emerald-700">
            <DogsBodLoader size="sm" />
            <span>{loadingMessage}</span>
          </div>
        )}

        {error && (
          <div className="mt-2 flex items-center justify-between gap-2 rounded-xl bg-red-50/80 px-3 py-2 text-xs text-red-700">
            <div className="flex items-center gap-1.5">
              <FiAlertCircle className="h-4 w-4" />
              <span>{error}</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Auto-scroll toggle indicator */}
      {!autoScroll && (
        <button
          type="button"
          onClick={() => setAutoScroll(true)}
          className="mt-2 inline-flex items-center gap-1 self-center rounded-full bg-emerald-600 px-3 py-1 text-xs font-medium text-white shadow-md shadow-emerald-300 hover:bg-emerald-700"
        >
          <FiChevronDown className="h-3 w-3" />
          Jump to latest
        </button>
      )}
    </div>
  );
};

export default MessageList;
