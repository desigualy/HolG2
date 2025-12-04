'use client';

// components/ui/CalmSection.tsx
import React, {
  useState,
  useEffect,
  useCallback,
  useRef,
} from 'react';
import { useAccessibility } from '@/context/AccessibilityContext';
import { useDyslexiaFont } from '@/hooks/accessibility';
import { emotionalTruncate } from '@/utils/emotionalTruncate';
import { FiVolume2, FiPause, FiPlay, FiHelpCircle } from 'react-icons/fi';

const SOULPRINT_SAFE = 'safe';

interface CalmSectionProps {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  tone?: 'CALM' | 'FOCUSED' | 'GENTLE' | 'ALERT';
  cognitiveLoad?: number;
  allowVoice?: boolean;
  className?: string;
  titleClassName?: string;
}

function getToneClasses(tone: CalmSectionProps['tone']) {
  switch (tone) {
    case 'FOCUSED':
      return 'bg-blue-50 border-blue-100';
    case 'GENTLE':
      return 'bg-emerald-50 border-emerald-100';
    case 'ALERT':
      return 'bg-amber-50 border-amber-100';
    case 'CALM':
    default:
      return 'bg-slate-50 border-slate-100';
  }
}

export default function CalmSection({
  title,
  subtitle,
  children,
  tone = 'CALM',
  cognitiveLoad = 0,
  allowVoice = false,
  className = '',
  titleClassName = 'font-semibold',
}: CalmSectionProps) {
  const { prefersReducedMotion, prefersMinimalLayout } = useAccessibility();
  const { isDyslexic } = useDyslexiaFont();

  const [isReading, setIsReading] = useState(false);
  const [paused, setPaused] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [isVoiceAvailable, setIsVoiceAvailable] = useState(false);
  const [currentReadIndex, setCurrentReadIndex] = useState(-1);

  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const speechTimeout = useRef<number | null>(null);

  const shouldSimplify = prefersMinimalLayout || cognitiveLoad > 80;

  useEffect(() => {
    if (!allowVoice) {
      setIsVoiceAvailable(false);
      return;
    }

    if (typeof window === 'undefined') {
      setIsVoiceAvailable(false);
      return;
    }

    const synth = window.speechSynthesis;
    setIsVoiceAvailable(!!synth);
  }, [allowVoice]);

  const stopSpeaking = useCallback(() => {
    if (typeof window === 'undefined') return;
    const synth = window.speechSynthesis;

    if (speechTimeout.current !== null) {
      window.clearTimeout(speechTimeout.current);
      speechTimeout.current = null;
    }

    if (synth.speaking || synth.pending) {
      synth.cancel();
    }

    setIsReading(false);
    setPaused(false);
    setCurrentReadIndex(-1);

    if (contentRef.current) {
      const elements = contentRef.current.querySelectorAll('p, li, h2, h3');
      elements.forEach((el) => {
        el.classList.remove('bg-yellow-100', 'bg-opacity-30');
      });
    }
  }, []);

  useEffect(() => {
    return () => {
      stopSpeaking();
    };
  }, [stopSpeaking]);

  const readElement = useCallback(
    (element: HTMLElement, index: number) => {
      if (typeof window === 'undefined') return;
      const synth = window.speechSynthesis;

      const text = element.innerText.trim();
      if (!text) return;

      const utterance = new SpeechSynthesisUtterance(text);
      utteranceRef.current = utterance;

      const elements = contentRef.current?.querySelectorAll('p, li, h2, h3');
      if (elements) {
        elements.forEach((el) => {
          el.classList.remove('bg-yellow-100', 'bg-opacity-30');
        });
      }

      element.classList.add('bg-yellow-100', 'bg-opacity-30');

      utterance.rate = prefersReducedMotion ? 0.9 : 1.05;
      utterance.pitch = 1;
      utterance.volume = 0.9;

      utterance.onend = () => {
        element.classList.remove('bg-yellow-100', 'bg-opacity-30');

        if (contentRef.current) {
          const allElements = contentRef.current.querySelectorAll(
            'p, li, h2, h3',
          );
          const nextIndex = index + 1;

          if (nextIndex < allElements.length) {
            setCurrentReadIndex(nextIndex);
            speechTimeout.current = window.setTimeout(() => {
              readElement(allElements[nextIndex] as HTMLElement, nextIndex);
            }, 500);
          } else {
            setIsReading(false);
            setPaused(false);
            setCurrentReadIndex(-1);
          }
        }
      };

      synth.speak(utterance);
    },
    [prefersReducedMotion]
  );

  const handleStartReading = useCallback(() => {
    if (!contentRef.current || typeof window === 'undefined') return;

    stopSpeaking();

    const elements = contentRef.current.querySelectorAll('p, li, h2, h3');
    if (!elements.length) return;

    setIsReading(true);
    setPaused(false);
    setCurrentReadIndex(0);

    readElement(elements[0] as HTMLElement, 0);
  }, [readElement, stopSpeaking]);

  useEffect(() => {
    if (!isReading || typeof window === 'undefined') return;

    const synth = window.speechSynthesis;

    if (paused && synth.speaking && !synth.paused) {
      synth.pause();
    } else if (!paused && synth.paused) {
      synth.resume();
    }
  }, [isReading, paused]);

  const toneClasses = getToneClasses(tone);

  const voiceIntro =
    cognitiveLoad > 80
      ? 'Voice playback slowed and simplified for high cognitive load moments.'
      : 'You can have this section read aloud at a gentle, steady pace.';

  return (
    <section
      className={`relative rounded-2xl border p-4 sm:p-5 md:p-6 ${toneClasses} ${className}`}
      data-soulprint={SOULPRINT_SAFE}
      aria-labelledby="calm-section-title"
      aria-describedby="calm-section-desc"
    >
      {/* Section header */}
      <div className="flex justify-between items-start mb-4">
        <div>
          <h2
            id="calm-section-title"
            className={`${titleClassName} ${
              shouldSimplify ? 'text-xl' : 'text-2xl'
            } mb-1`}
          >
            {emotionalTruncate(title, { maxLength: shouldSimplify ? 60 : 80, preferSentenceBoundary: true })}
          </h2>
          {subtitle && !shouldSimplify && (
            <p id="calm-section-desc" className="opacity-80 text-base">
              {emotionalTruncate(subtitle, { maxLength: shouldSimplify ? 120 : 160, preferSentenceBoundary: true })}
            </p>
          )}
        </div>

        {/* Voice controls */}
        {isVoiceAvailable && (
          <div className="flex space-x-2">
            {!isReading ? (
              <button
                onClick={handleStartReading}
                aria-label="Read section aloud"
                className="p-2 rounded-full bg-blue-100 bg-opacity-70 text-blue-800 hover:bg-blue-200 focus:outline-none focus:ring-2 focus:ring-blue-300 focus:ring-opacity-50 disabled:opacity-50"
                disabled={cognitiveLoad > 85}
              >
                <FiVolume2 />
              </button>
            ) : (
              <button
                onClick={() => setPaused(!paused)}
                aria-label={paused ? 'Resume reading' : 'Pause reading'}
                className="p-2 rounded-full bg-yellow-100 bg-opacity-70 text-yellow-800 hover:bg-yellow-200 focus:outline-none focus:ring-2 focus:ring-yellow-300 focus:ring-opacity-50"
              >
                {paused ? <FiPlay /> : <FiPause />}
              </button>
            )}
            <button
              onClick={() => setShowHelp(!showHelp)}
              aria-label={showHelp ? 'Hide explanation' : 'Explain section'}
              className="p-2 rounded-full bg-purple-100 bg-opacity-70 text-purple-800 hover:bg-purple-200 focus:outline-none focus:ring-2 focus:ring-purple-300 focus:ring-opacity-50"
            >
              <FiHelpCircle />
            </button>
          </div>
        )}
      </div>

      {/* Voice helper text */}
      {isVoiceAvailable && showHelp && (
        <div className="mb-3 rounded-lg bg-white/70 p-3 text-sm text-gray-700">
          <p className={isDyslexic ? 'font-dyslexia' : ''}>
            This section can be read aloud using your browser&apos;s speech engine,
            presented at a pace matching your emotional state. {voiceIntro}
          </p>
        </div>
      )}

      {/* Content container */}
      <div
        ref={contentRef}
        className={`prose max-w-none ${
          shouldSimplify ? 'text-base space-y-3' : 'text-lg space-y-4'
        } ${
          cognitiveLoad > 80 ? 'opacity-90' : 'opacity-100'
        } transition-all duration-500`}
      >
        {children}
      </div>
    </section>
  );
}
