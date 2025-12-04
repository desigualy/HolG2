'use client';

// components/chat/MessageInput.tsx
import React, {
  useState,
  useEffect,
  useRef,
  useCallback,
  KeyboardEvent,
  ChangeEvent,
  FormEvent,
} from 'react';
import { useDyslexiaFont } from '@/hooks/accessibility';
import { useVoiceStatus } from '@/hooks/voice/useVoiceStatus';
import { useVoiceRecognition } from '@/hooks/voice/useVoiceRecognition';
import { useCognitiveLoad } from '@/hooks/useCognitiveLoad';
import { FiSend, FiMic, FiMicOff, FiType } from 'react-icons/fi';
import GentleTitle from '@/components/ui/GentleTitle';
import CalmSection from '@/components/ui/CalmSection';
import DogsBodLoader from '@/components/DogsBod-i/DogsBodLoader';

export interface MessageInputProps {
  onSend: (message: string) => void;
  disabled?: boolean;
  placeholder?: string;
  initialValue?: string;
  maxLength?: number;
  onTypingChange?: (isTyping: boolean) => void;
}

const DEFAULT_MAX_LENGTH = 800;

const SOULPRINT_SAFE = 'safe';

export default function MessageInput({
  onSend,
  disabled = false,
  placeholder = "Share what's on your mind…",
  initialValue = '',
  maxLength = DEFAULT_MAX_LENGTH,
  onTypingChange,
}: MessageInputProps) {
  const [value, setValue] = useState(initialValue);
  const [isComposing, setIsComposing] = useState(false);
  const [charCount, setCharCount] = useState(initialValue.length);
  const [isFocused, setIsFocused] = useState(false);

  const { isDyslexic } = useDyslexiaFont();
  const { cognitiveLoad } = useCognitiveLoad();

  const {
    isVoiceAvailable,
    isListening,
    toggleListening,
    transcript,
    finalTranscript,
    resetTranscript,
  } = useVoiceRecognition();

  const { statusLabel } = useVoiceStatus();

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const lastValueRef = useRef<string>(initialValue);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    setValue(initialValue);
    setCharCount(initialValue.length);
  }, [initialValue]);

  const reportTyping = useCallback(
    (typing: boolean) => {
      if (!onTypingChange) return;
      onTypingChange(typing);
    },
    [onTypingChange]
  );

  const handleTypingStart = useCallback(() => {
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    if (lastValueRef.current === value) return;

    reportTyping(true);

    typingTimeoutRef.current = setTimeout(() => {
      reportTyping(false);
      typingTimeoutRef.current = null;
      lastValueRef.current = value;
    }, 2000);
  }, [reportTyping, value]);

  const handleChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    const newValue = event.target.value;
    if (newValue.length > maxLength) {
      setValue(newValue.slice(0, maxLength));
      setCharCount(maxLength);
      return;
    }

    setValue(newValue);
    setCharCount(newValue.length);
    handleTypingStart();
  };

  const handleCompositionStart = () => {
    setIsComposing(true);
  };

  const handleCompositionEnd = () => {
    setIsComposing(false);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey && !isComposing) {
      event.preventDefault();
      if (value.trim().length > 0) {
        handleSend();
      }
    }
  };

  const handleSend = () => {
    const trimmed = value.trim();
    if (!trimmed) return;

    onSend(trimmed);
    setValue('');
    setCharCount(0);
    reportTyping(false);
    lastValueRef.current = '';
    resetTranscript();
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    handleSend();
  };

  useEffect(() => {
    if (!textareaRef.current) return;

    textareaRef.current.style.height = 'auto';
    textareaRef.current.style.height = `${Math.min(
      textareaRef.current.scrollHeight,
      200
    )}px`;
  }, [value]);

  useEffect(() => {
    if (!finalTranscript) return;
    setValue((prev) => {
      const next = prev ? `${prev.trimEnd()} ${finalTranscript}` : finalTranscript;
      setCharCount(next.length);
      return next;
    });
  }, [finalTranscript]);

  useEffect(() => {
    return () => {
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
      reportTyping(false);
    };
  }, [reportTyping]);

  const handleFocus = () => {
    setIsFocused(true);
  };

  const handleBlur = () => {
    setIsFocused(false);
  };

  const remaining = maxLength - charCount;
  const isOver80 = charCount / maxLength > 0.8;
  const isOver95 = charCount / maxLength > 0.95;

  const cognitiveSeverity =
    cognitiveLoad > 90 ? 'high' : cognitiveLoad > 70 ? 'medium' : 'low';

  return (
    <CalmSection
      title="Share your thoughts"
      subtitle="You can type or speak. We’ll keep things gentle and emotionally aware."
      tone="CALM"
      cognitiveLoad={cognitiveLoad}
      allowVoice={isVoiceAvailable}
    >
      <form
        onSubmit={handleSubmit}
        data-soulprint={SOULPRINT_SAFE}
        className="space-y-2"
      >
        <div className="relative">
          <textarea
            ref={textareaRef}
            value={value}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            onCompositionStart={handleCompositionStart}
            onCompositionEnd={handleCompositionEnd}
            onFocus={handleFocus}
            onBlur={handleBlur}
            disabled={disabled || isListening}
            placeholder={placeholder}
            className={`w-full resize-none overflow-hidden rounded-lg border bg-white/80 p-3 pr-12 text-sm shadow-sm outline-none transition-all duration-200 ${
              isDyslexic ? 'font-dyslexia leading-relaxed' : ''
            } ${
              isFocused
                ? 'border-emerald-400 ring-2 ring-emerald-200'
                : 'border-gray-200'
            } ${
              isListening
                ? 'border-indigo-400 ring-2 ring-indigo-200'
                : ''
            }`}
            rows={3}
            aria-label="Message input"
          />

          <button
            type="submit"
            disabled={disabled || !value.trim() || isListening}
            className={`absolute bottom-2 right-2 inline-flex h-8 w-8 items-center justify-center rounded-full text-white shadow-md transition-all ${
              disabled || !value.trim() || isListening
                ? 'bg-gray-300 cursor-not-allowed'
                : 'bg-emerald-500 hover:bg-emerald-600'
            }`}
            aria-label="Send message"
          >
            <FiSend className="h-4 w-4" />
          </button>
        </div>

        <div className="flex items-center justify-between text-xs text-gray-600">
          <div className="flex items-center space-x-2">
            {isVoiceAvailable ? (
              <button
                type="button"
                onClick={toggleListening}
                className={`inline-flex items-center space-x-1 rounded-full px-2 py-1 text-xs font-medium transition-colors ${
                  isListening
                    ? 'bg-indigo-100 text-indigo-800'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
                aria-pressed={isListening}
                aria-label={
                  isListening ? 'Stop voice input' : 'Start voice input'
                }
              >
                {isListening ? (
                  <FiMicOff className="h-3 w-3" />
                ) : (
                  <FiMic className="h-3 w-3" />
                )}
                <span>{isListening ? 'Listening…' : 'Use voice'}</span>
              </button>
            ) : (
              <span className="inline-flex items-center space-x-1 rounded-full bg-gray-100 px-2 py-1 text-gray-500">
                <FiType className="h-3 w-3" />
                <span>Typing only</span>
              </span>
            )}

            {transcript && !finalTranscript && (
              <span
                className={`rounded-full bg-indigo-50 px-2 py-1 text-[0.7rem] text-indigo-700 ${
                  isDyslexic ? 'font-dyslexia' : ''
                }`}
              >
                Live: {transcript.slice(0, 60)}
                {transcript.length > 60 ? '…' : ''}
              </span>
            )}
          </div>

          <div className="flex items-center space-x-2">
            <span
              className={`inline-flex items-center rounded-full px-2 py-1 text-[0.7rem] ${
                isOver95
                  ? 'bg-red-100 text-red-700'
                  : isOver80
                  ? 'bg-yellow-100 text-yellow-800'
                  : 'bg-gray-100 text-gray-600'
              }`}
            >
              {remaining} chars left
            </span>

            <span
              className={`rounded-full px-2 py-1 text-[0.7rem] ${
                cognitiveSeverity === 'high'
                  ? 'bg-red-100 text-red-700'
                  : cognitiveSeverity === 'medium'
                  ? 'bg-yellow-100 text-yellow-800'
                  : 'bg-emerald-50 text-emerald-700'
              }`}
            >
              Cognitive load: {Math.round(cognitiveLoad)}%
            </span>
          </div>
        </div>
      </form>

      {/* Microphone listening indicator */}
      {isListening && (
        <div className="absolute inset-0 flex items-center justify-center rounded-lg bg-black bg-opacity-30">
          <div className="text-center">
            {/* DogsBodLoader uses `task`, not `active`/`message` */}
            <DogsBodLoader task="VOICE_LISTENING" />
            <GentleTitle className="mt-2 text-white">
              Listening for your resonance...
            </GentleTitle>
            <p className={`mt-1 text-white ${isDyslexic ? 'font-dyslexia' : ''}`}>
              Speak naturally, I&apos;m attuned to your emotional tone
            </p>
          </div>
        </div>
      )}

      {/* Cognitive load warning */}
      {cognitiveLoad > 0.8 && !isListening && (
        <div className="mt-2 rounded-lg bg-soft-yellow p-2 text-center">
          <p className={`font-semibold ${isDyslexic ? 'font-dyslexia' : ''}`}>
            Resonance Warning
          </p>
          <p className={isDyslexic ? 'font-dyslexia' : ''}>
            High cognitive load ({Math.round(cognitiveLoad * 100)}%). Consider shorter messages or
            a brief pause to stay grounded.
          </p>
        </div>
      )}

      {/* Voice status summary */}
      {isVoiceAvailable && (
        <p className="mt-1 text-xs text-gray-500">
          Voice status: <span className="font-medium">{statusLabel}</span>
        </p>
      )}
    </CalmSection>
  );
}
