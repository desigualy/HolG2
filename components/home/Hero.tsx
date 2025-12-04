// components/home/Hero.tsx
import React, { useState, useEffect, useRef } from 'react';
import { useDyslexiaFont } from '@/hooks/accessibility/useDyslexiaFont';
import { useEmotionalResonance } from '@/hooks/emotional/useEmotionalResonance';
import useVoiceNav from '@/hooks/accessibility/useVoiceNav';
import HeroSection from '../hero/HeroSection';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faWaveSquare,
  faCompass,
  faUsers,
  faCalendarDays,
  faVolumeUp,
  faVolumeMute,
  faChevronDown,
} from '@fortawesome/free-solid-svg-icons';

// Local helper: broadcast a resonance pulse event into the window
function triggerResonancePulse(level: number) {
  if (typeof window === 'undefined') return;

  window.dispatchEvent(
    new CustomEvent('resonance:pulse', {
      detail: {
        level,
        timestamp: Date.now(),
        source: 'home_hero',
      },
    })
  );
}

const HomeHero: React.FC = () => {
  // Dyslexia-friendly font – matches the hook's actual return type:
  // { isDyslexic: boolean; toggleDyslexicFont: () => void; }
  const { isDyslexic } = useDyslexiaFont();

  // Emotional resonance context
  const emotional = useEmotionalResonance() as any;
  const currentResonance: number = emotional?.resonanceLevel ?? 0;

  const addPositiveSignal = (eventType: string) => {
    try {
      if (typeof emotional?.registerResonanceEvent === 'function') {
        emotional.registerResonanceEvent(eventType, {
          source: 'home_hero',
          timestamp: Date.now(),
        });
      }
    } catch (e) {
      console.warn('Failed to register resonance event from HomeHero:', e);
    }
  };

  // Voice navigation hook – adapt to the new API
  const voiceNav = useVoiceNav() as any;
  const { isActive, toggleVoiceNav, registerCommand, unregisterCommand } = voiceNav;

  const isVoiceActive: boolean = !!isActive;

  const registerVoiceCommand = (
    phrase: string,
    handler: (() => void) | null
  ) => {
    if (!handler) {
      if (typeof unregisterCommand === 'function') {
        unregisterCommand(phrase);
      }
      return;
    }

    if (typeof registerCommand === 'function') {
      registerCommand({
        phrase,
        description: phrase,
        category: 'custom',
        action: () => handler(),
      });
    }
  };

  const toggleVoice = () => {
    if (typeof toggleVoiceNav === 'function') {
      toggleVoiceNav();
    }
  };

  const [resonancePulse, setResonancePulse] = useState(false);
  const [showFeaturesHint, setShowFeaturesHint] = useState(true);
  const featuresHintTimeout = useRef<NodeJS.Timeout | null>(null);

  const fontClass = isDyslexic
    ? 'font-opendyslexic leading-relaxed'
    : 'font-sans';

  // Register voice commands
  useEffect(() => {
    registerVoiceCommand('enable voice', () => {
      handleToggleVoice();
    });

    registerVoiceCommand('disable voice', () => {
      handleToggleVoice();
    });

    registerVoiceCommand('scroll down', () => {
      if (typeof window !== 'undefined') {
        window.scrollTo({
          top: window.innerHeight,
          behavior: 'smooth',
        });
      }
    });

    registerVoiceCommand('resonate', () => {
      triggerResonancePulse(currentResonance);
      setResonancePulse(true);
      setTimeout(() => setResonancePulse(false), 1200);
      addPositiveSignal('voice_resonance_pulse');
    });

    return () => {
      registerVoiceCommand('enable voice', null);
      registerVoiceCommand('disable voice', null);
      registerVoiceCommand('scroll down', null);
      registerVoiceCommand('resonate', null);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentResonance]);

  // Handle voice toggle
  const handleToggleVoice = () => {
    toggleVoice();
    addPositiveSignal('voice_toggle');
  };

  // Handle resonance pulse (button)
  const handleResonancePulse = () => {
    triggerResonancePulse(currentResonance);
    setResonancePulse(true);
    setTimeout(() => setResonancePulse(false), 1200);
    addPositiveSignal('resonance_pulse');
  };

  // Auto-hide features hint
  useEffect(() => {
    featuresHintTimeout.current = setTimeout(() => {
      setShowFeaturesHint(false);
    }, 10000);

    return () => {
      if (featuresHintTimeout.current) clearTimeout(featuresHintTimeout.current);
    };
  }, []);

  // Get resonance color
  const getResonanceColor = () => {
    const safeLevel = Number.isFinite(currentResonance)
      ? Math.max(0, Math.min(1, currentResonance))
      : 0;
    const hue = Math.round(safeLevel * 120); // 0 (red) to 120 (green)
    return `hsl(${hue}, 70%, 60%)`;
  };

  return (
    <>
      <HeroSection
        title="Journey Gently"
        subtitle="Discover travel experiences designed for comfort, kindness, and emotional resonance"
        onSearch={query => console.log('Search:', query)}
        onVoiceSearch={async () => {
          // In a real app, this would connect to voice recognition API
          await new Promise(resolve => setTimeout(resolve, 1500));
          return 'calm beach retreat';
        }}
        backgroundMode="auto"
        backgroundAnimation="waves"
        initialAnimationSpeed={5}
      />

      {/* Features hint */}
      {showFeaturesHint && (
        <div className="fixed bottom-4 left-1/2 transform -translate-x-1/2 z-30">
          <div className="bg-white/90 backdrop-blur-sm rounded-full shadow-lg px-6 py-3 flex items-center animate-bounce">
            <FontAwesomeIcon
              icon={faChevronDown}
              className="text-blue-500 mr-2"
            />
            <span className={`${fontClass} text-gray-700`}>
              Explore gentle features below
            </span>
          </div>
        </div>
      )}

      {/* Voice toggle button */}
      <button
        onClick={handleToggleVoice}
        className={`fixed top-4 right-4 z-30 px-4 py-2 rounded-full flex items-center ${
          isVoiceActive
            ? 'bg-green-500/20 text-green-600'
            : 'bg-white/10 backdrop-blur-sm text-gray-700 hover:bg-white/20'
        } transition-colors shadow-lg`}
      >
        <FontAwesomeIcon
          icon={isVoiceActive ? faVolumeUp : faVolumeMute}
          className="mr-2"
        />
        <span className={fontClass}>
          {isVoiceActive ? 'Voice Active' : 'Enable Voice'}
        </span>
      </button>

      {/* Resonance pulse button */}
      <button
        onClick={handleResonancePulse}
        className="fixed bottom-4 right-4 z-30 w-12 h-12 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center shadow-lg"
        aria-label="Pulse with resonance"
      >
        <div
          className={`w-4 h-4 rounded-full ${
            resonancePulse ? 'animate-ping' : 'animate-pulse'
          }`}
          style={{ backgroundColor: getResonanceColor() }}
        />
      </button>

      {/* Voice command help */}
      {isVoiceActive && (
        <div className="fixed bottom-20 left-1/2 transform -translate-x-1/2 z-30">
          <div className="bg-white/90 backdrop-blur-sm rounded-lg shadow-lg px-6 py-3">
            <div className="flex items-center">
              <div className="w-3 h-3 rounded-full bg-green-400 animate-pulse mr-3" />
              <p className={`${fontClass} text-gray-700`}>
                Voice active: Say &quot;enable voice&quot;, &quot;disable
                voice&quot;, &quot;scroll down&quot;, or &quot;resonate&quot;
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default HomeHero;
