'use client';

import React, { useEffect, useRef, useState } from 'react';
import HeroBackground from './HeroBackground';
import HeroContent from './HeroContent';

import { useDyslexiaFont } from '@/hooks/accessibility/useDyslexiaFont';
import { useEmotionalResonance } from '@/hooks/emotional/useEmotionalResonance';

import EmotionalCard from '@/components/ui/EmotionalCard';
import GentleTitle from '@/components/ui/GentleTitle';

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faWaveSquare,
  faCompass,
  faUsers,
  faCalendarDays,
  faVolumeUp,
  faVolumeMute,
} from '@fortawesome/free-solid-svg-icons';

interface HeroSectionProps {
  title: string;
  subtitle: string;
  onSearch: (query: string) => void;
  onVoiceSearch?: () => Promise<string> | void;
  // Match HeroBackgroundProps exactly:
  // mode: 'auto' | 'day' | 'night'
  backgroundMode?: 'auto' | 'day' | 'night';
  // animation: 'none' | 'waves' | 'particles' | 'gradient'
  backgroundAnimation?: 'none' | 'waves' | 'particles' | 'gradient';
  initialAnimationSpeed?: number;
}

const HeroSection: React.FC<HeroSectionProps> = ({
  title,
  subtitle,
  onSearch,
  onVoiceSearch,
  backgroundMode = 'auto',
  backgroundAnimation = 'waves',
  initialAnimationSpeed = 4,
}) => {
  // Dyslexia-friendly font state
  const { isDyslexic } = useDyslexiaFont();

  // Emotional resonance context (adapted to existing API)
  const emotional = useEmotionalResonance() as any;
  const currentResonance: number = emotional?.resonanceLevel ?? 0;

  const addPositiveSignal = (eventType: string) => {
    try {
      if (typeof emotional?.registerResonanceEvent === 'function') {
        emotional.registerResonanceEvent(eventType, {
          source: 'hero_section',
          timestamp: Date.now(),
        });
      }
    } catch (e) {
      console.warn('Failed to register resonance event from HeroSection:', e);
    }
  };

  const [isMounted, setIsMounted] = useState(false);
  const [isVoiceActive, setIsVoiceActive] = useState(false);
  const [showIntro, setShowIntro] = useState(true);
  const [activeFeature, setActiveFeature] = useState(0);
  const introTimeout = useRef<NodeJS.Timeout | null>(null);

  const fontClass = isDyslexic
    ? 'font-opendyslexic leading-relaxed'
    : 'font-sans';

  const FEATURES = [
    {
      icon: faWaveSquare,
      title: 'Resonance Matching',
      description:
        'Journeys adapt to your emotional state for truly personalized experiences',
    },
    {
      icon: faCompass,
      title: 'Gentle Exploration',
      description:
        'Discover places that respect your pace and sensory preferences',
    },
    {
      icon: faUsers,
      title: 'Kind Community',
      description:
        'Connect with fellow travelers in our carefully moderated spaces',
    },
    {
      icon: faCalendarDays,
      title: 'Mindful Planning',
      description:
        'Itineraries designed to reduce stress and cognitive load',
    },
  ];

  useEffect(() => {
    setIsMounted(true);

    introTimeout.current = setTimeout(() => {
      setShowIntro(false);
    }, 8000);

    return () => {
      if (introTimeout.current) clearTimeout(introTimeout.current);
    };
  }, []);

  const handleToggleVoice = () => {
    setIsVoiceActive(prev => !prev);
    addPositiveSignal('voice_toggle');

    try {
      if (onVoiceSearch) {
        // Fire and forget – we don’t care about the returned query here
        void onVoiceSearch();
      }
    } catch (e) {
      console.warn('Voice search handler threw an error:', e);
    }
  };

  const handleSearch = (query: string) => {
    if (introTimeout.current) clearTimeout(introTimeout.current);
    setShowIntro(false);
    onSearch(query);
  };

  const handleResonancePulse = () => {
    // No external animation util – just log a positive signal
    addPositiveSignal('resonance_pulse');
  };

  const getResonanceColor = () => {
    const safeLevel = Number.isFinite(currentResonance)
      ? Math.max(0, Math.min(1, currentResonance))
      : 0;
    const hue = Math.round(safeLevel * 120); // 0 (red) to 120 (green)
    return `hsl(${hue}, 70%, 60%)`;
  };

  return (
    <HeroBackground
      mode={backgroundMode}
      animation={backgroundAnimation}
      initialAnimationSpeed={initialAnimationSpeed}
    >
      {showIntro ? (
        <div className="relative z-10 h-full flex flex-col justify-center items-center px-4 text-center">
          <div className="max-w-3xl">
            <GentleTitle
              level={1}
              className="text-white mb-6 text-4xl md:text-6xl"
            >
              Journey Gently
            </GentleTitle>

            <p
              className={`text-xl text-white/90 max-w-2xl mx-auto mb-10 ${fontClass}`}
            >
              A travel experience designed for comfort, kindness, and emotional
              resonance
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
              {FEATURES.map((feature, index) => (
                <div
                  key={index}
                  className={`cursor-pointer ${
                    activeFeature === index ? 'ring-2 ring-white rounded-xl' : ''
                  }`}
                  onClick={() => setActiveFeature(index)}
                  onMouseEnter={() => setActiveFeature(index)}
                >
                  <EmotionalCard className="bg-white/10 backdrop-blur-sm border border-white/20 hover:bg-white/20 transition-colors">
                    <FontAwesomeIcon
                      icon={feature.icon}
                      className="text-white text-3xl mb-4"
                    />
                    <GentleTitle
                      level={3}
                      className="text-white !text-xl mb-2"
                    >
                      {feature.title}
                    </GentleTitle>
                    <p className={`text-white/80 ${fontClass}`}>
                      {feature.description}
                    </p>
                  </EmotionalCard>
                </div>
              ))}
            </div>

            <div className="flex flex-col items-center gap-4">
              <button
                onClick={() => setShowIntro(false)}
                className="px-8 py-4 bg-white/20 hover:bg-white/30 text-white backdrop-blur-sm rounded-full text-lg transition-colors flex items-center"
              >
                <span className={`mr-3 ${fontClass}`}>
                  Begin Gentle Exploration
                </span>
                <FontAwesomeIcon icon={faCompass} />
              </button>

              <button
                onClick={handleToggleVoice}
                className={`px-6 py-3 rounded-full flex items-center ${
                  isVoiceActive
                    ? 'bg-green-500/20 text-green-300'
                    : 'bg-white/10 text-white/70 hover:bg-white/20'
                } transition-colors`}
              >
                <FontAwesomeIcon
                  icon={isVoiceActive ? faVolumeUp : faVolumeMute}
                  className="mr-2"
                />
                <span className={fontClass}>
                  {isVoiceActive ? 'Voice Active' : 'Enable Voice'}
                </span>
              </button>
            </div>
          </div>

          {isVoiceActive && (
            <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2">
              <EmotionalCard className="bg-white/20 backdrop-blur-sm border-white/30">
                <div className="flex items-center">
                  <div className="w-3 h-3 rounded-full bg-green-400 animate-pulse mr-3" />
                  <p className={`text-white ${fontClass}`}>
                    Voice active – speak your journey intentions
                  </p>
                </div>
              </EmotionalCard>
            </div>
          )}
        </div>
      ) : (
        <HeroContent
          title={title}
          subtitle={subtitle}
          onSearch={handleSearch}
          onVoiceSearch={onVoiceSearch}
        />
      )}

      {/* Resonance pulse button */}
      <button
        onClick={handleResonancePulse}
        className="absolute bottom-4 right-4 z-20 w-12 h-12 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center"
        aria-label="Pulse with resonance"
      >
        <div
          className="w-4 h-4 rounded-full animate-pulse"
          style={{ backgroundColor: getResonanceColor() }}
        />
      </button>
    </HeroBackground>
  );
};

export default HeroSection;
