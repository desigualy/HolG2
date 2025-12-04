// components/home/Features.tsx
import React, { useState, useEffect, useRef } from 'react';
import { useDyslexiaFont } from '@/hooks/accessibility/useDyslexiaFont';
import { useEmotionalResonance } from '@/hooks/emotional/useEmotionalResonance';
import useVoiceNav from '@/hooks/accessibility/useVoiceNav';
import EmotionalCard from '@/components/ui/EmotionalCard';
import GentleTitle from '@/components/ui/GentleTitle';
import ResonanceIndicator from '@/components/ui/ResonanceIndicator';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faHeartbeat,
  faCompass,
  faUsers,
  faLock,
  faLeaf,
  faVolumeUp,
  faHandHoldingHeart,
  faBrain,
  faShieldAlt,
  faComments,
  faCloudSun,
  faWaveSquare,
} from '@fortawesome/free-solid-svg-icons';

// Local helper: broadcast a resonance pulse event into the window
function triggerResonancePulse(level: number) {
  if (typeof window === 'undefined') return;

  window.dispatchEvent(
    new CustomEvent('resonance:pulse', {
      detail: {
        level,
        timestamp: Date.now(),
        source: 'home_features',
      },
    })
  );
}

const Features: React.FC = () => {
  const { isDyslexic } = useDyslexiaFont();

  // Emotional resonance context (adapted to existing API)
  const emotional = useEmotionalResonance() as any;
  const currentResonance: number = emotional?.resonanceLevel ?? 0;

  const addPositiveSignal = (eventType: string) => {
    try {
      if (typeof emotional?.registerResonanceEvent === 'function') {
        emotional.registerResonanceEvent(eventType, {
          source: 'home_features',
          timestamp: Date.now(),
        });
      }
    } catch (e) {
      console.warn('Failed to register resonance event from Features:', e);
    }
  };

  // Voice navigation hook – adapt to new API
  const voiceNav = useVoiceNav() as any;
  const { isActive, registerCommand, unregisterCommand } = voiceNav || {};
  const isVoiceActive: boolean = !!isActive;

  const registerVoiceCommand = (
    phrase: string,
    handler: (() => void) | null
  ) => {
    if (!voiceNav) return;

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

  const [activeFeature, setActiveFeature] = useState(0);
  const [resonancePulse, setResonancePulse] = useState(false);
  const featuresRef = useRef<HTMLDivElement>(null);

  const fontClass = isDyslexic
    ? 'font-opendyslexic leading-relaxed'
    : 'font-sans';

  // Feature data with resonance matching
  const FEATURES = [
    {
      id: 1,
      icon: faHeartbeat,
      title: 'Emotional Resonance',
      description:
        'Our system gently adapts to your emotional state, offering journeys that match your current resonance level for a truly personalized experience',
      resonance: 0.9,
    },
    {
      id: 2,
      icon: faCompass,
      title: 'Gentle Exploration',
      description:
        'Discover destinations at your own pace with sensory-friendly options and reduced cognitive load pathways',
      resonance: 0.85,
    },
    {
      id: 3,
      icon: faUsers,
      title: 'Kind Community',
      description:
        'Connect with fellow travelers in our carefully moderated, troll-free spaces designed for respectful interaction',
      resonance: 0.8,
    },
    {
      id: 4,
      icon: faLock,
      title: 'Emotional Safeguards',
      description:
        'Built-in protections monitor for distress signals and gently adjust content to maintain your comfort',
      resonance: 0.95,
    },
    {
      id: 5,
      icon: faLeaf,
      title: 'Calm Interface',
      description:
        'Neurodiverse-friendly design with reduced visual clutter, soft contrasts, and dyslexia-friendly options',
      resonance: 0.75,
    },
    {
      id: 6,
      icon: faVolumeUp,
      title: 'Voice-First Experience',
      description:
        'Navigate naturally with voice commands, or switch seamlessly to text when preferred',
      resonance: 0.7,
    },
    {
      id: 7,
      icon: faHandHoldingHeart,
      title: 'Accessible Journeys',
      description:
        'Curated experiences designed with cognitive, sensory, and mobility needs in mind',
      resonance: 0.85,
    },
    {
      id: 8,
      icon: faBrain,
      title: 'Reduced Cognitive Load',
      description:
        'Simplified choices, clear information hierarchies, and predictable patterns to minimize decision fatigue',
      resonance: 0.9,
    },
    {
      id: 9,
      icon: faShieldAlt,
      title: 'Troll Protection',
      description:
        'Our Scottish guardian monitors forums to ensure conversations remain kind and respectful',
      resonance: 0.95,
    },
    {
      id: 10,
      icon: faComments,
      title: 'Patient Assistance',
      description:
        'Ch@, your voice companion, provides gentle guidance without pressure or urgency',
      resonance: 0.8,
    },
    {
      id: 11,
      icon: faCloudSun,
      title: 'Atmosphere Forecast',
      description:
        'Know what a place feels like before you visit with emotional overlays and sensory forecasts',
      resonance: 0.75,
    },
    {
      id: 12,
      icon: faWaveSquare,
      title: 'Resonance Matching',
      description:
        'Find group trips and companions whose emotional resonance aligns with yours for harmonious travel',
      resonance: 0.85,
    },
  ];

  // Filter features based on current resonance
  const filteredFeatures = FEATURES.filter(
    feature => Math.abs(feature.resonance - currentResonance) < 0.3
  );

  // Register voice commands
  useEffect(() => {
    registerVoiceCommand('next feature', () => {
      const next = activeFeature < FEATURES.length ? activeFeature + 1 : 1;
      handleFeatureSelect(next);
    });

    registerVoiceCommand('previous feature', () => {
      const prev = activeFeature > 1 ? activeFeature - 1 : FEATURES.length;
      handleFeatureSelect(prev);
    });

    registerVoiceCommand('resonate features', () => {
      triggerResonancePulse(currentResonance);
      setResonancePulse(true);
      setTimeout(() => setResonancePulse(false), 1200);
    });

    return () => {
      registerVoiceCommand('next feature', null);
      registerVoiceCommand('previous feature', null);
      registerVoiceCommand('resonate features', null);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeFeature, currentResonance]);

  // Handle feature selection
  const handleFeatureSelect = (id: number) => {
    setActiveFeature(id);
    addPositiveSignal('feature_selected');

    // Scroll to feature if not in view
    setTimeout(() => {
      const element = document.getElementById(`feature-${id}`);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    }, 100);
  };

  // Get resonance color for feature
  const getResonanceColor = (resonance: number) => {
    const safe = Number.isFinite(resonance)
      ? Math.max(0, Math.min(1, resonance))
      : 0;
    const hue = Math.round(safe * 120); // 0 (red) to 120 (green)
    return `hsl(${hue}, 70%, 85%)`;
  };

  return (
    <section
      className="py-16 px-4 bg-gradient-to-b from-blue-50 to-white"
      aria-labelledby="features-heading"
      ref={featuresRef}
    >
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16" id="features-heading">
          <div className="mx-auto mb-4 inline-block">
            <ResonanceIndicator size="large" />
          </div>
          <GentleTitle
            level={2}
            className="text-gray-800 mb-4"
          >
            Gentle Features for Mindful Journeys
          </GentleTitle>
          <p className={`max-w-3xl mx-auto text-gray-600 text-xl ${fontClass}`}>
            Designed with neurodiversity, emotional sensitivity, and
            accessibility at heart
          </p>
        </div>

        {/* Resonance info */}
        <div className="mb-12 max-w-4xl mx-auto">
          <EmotionalCard className="p-6">
            <div className="flex flex-col md:flex-row md:items-center gap-6">
              <div className="flex-1">
                <h3
                  className={`text-lg font-medium text-gray-800 mb-2 ${fontClass}`}
                >
                  Resonance Filter Active
                </h3>
                <p className={`text-gray-600 ${fontClass}`}>
                  Showing {filteredFeatures.length} of {FEATURES.length} features
                  that match your current emotional resonance (
                  {Math.round(currentResonance * 100)}%)
                </p>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={() =>
                    handleFeatureSelect(
                      activeFeature > 1 ? activeFeature - 1 : FEATURES.length
                    )
                  }
                  className="px-4 py-2 bg-blue-100 hover:bg-blue-200 text-blue-800 rounded-lg"
                  aria-label="Previous feature"
                >
                  Previous
                </button>
                <button
                  onClick={() =>
                    handleFeatureSelect(
                      activeFeature < FEATURES.length ? activeFeature + 1 : 1
                    )
                  }
                  className="px-4 py-2 bg-blue-100 hover:bg-blue-200 text-blue-800 rounded-lg"
                  aria-label="Next feature"
                >
                  Next
                </button>
              </div>
            </div>
          </EmotionalCard>
        </div>

        {/* Features grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredFeatures.map(feature => (
            <div
              key={feature.id}
              id={`feature-${feature.id}`}
              className={`transition-all duration-300 ${
                activeFeature === feature.id
                  ? 'scale-[1.02]'
                  : 'hover:scale-[1.01]'
              }`}
              onClick={() => handleFeatureSelect(feature.id)}
            >
              <EmotionalCard
                className={`h-full border-2 ${
                  activeFeature === feature.id
                    ? 'border-blue-300 bg-blue-50'
                    : 'border-gray-200'
                } overflow-hidden`}
              >
                <div className="flex">
                  <div
                    className="flex items-center justify-center w-16 h-16 rounded-full mr-4 flex-shrink-0"
                    style={{ backgroundColor: getResonanceColor(feature.resonance) }}
                  >
                    <FontAwesomeIcon
                      icon={feature.icon}
                      className={`text-2xl ${
                        activeFeature === feature.id
                          ? 'text-blue-600'
                          : 'text-gray-600'
                      }`}
                    />
                  </div>

                  <div>
                    <GentleTitle
                      level={3}
                      className={`mb-2 ${
                        activeFeature === feature.id
                          ? 'text-blue-700'
                          : 'text-gray-800'
                      }`}
                    >
                      {feature.title}
                    </GentleTitle>
                    <p className={`text-gray-600 ${fontClass}`}>
                      {feature.description}
                    </p>
                  </div>
                </div>

                <div className="flex items-center mt-4 pt-4 border-t border-gray-100">
                  <div className="flex-1">
                    <div className="flex items-center">
                      <div
                        className="w-2 h-2 rounded-full mr-2"
                        style={{
                          backgroundColor: `hsl(${Math.round(
                            feature.resonance * 120
                          )}, 70%, 50%)`,
                        }}
                      />
                      <span
                        className={`text-sm ${fontClass} ${
                          activeFeature === feature.id
                            ? 'text-blue-600'
                            : 'text-gray-500'
                        }`}
                      >
                        {Math.round(feature.resonance * 100)}% resonance match
                      </span>
                    </div>
                  </div>

                  {activeFeature === feature.id && (
                    <div className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-sm">
                      Active
                    </div>
                  )}
                </div>
              </EmotionalCard>
            </div>
          ))}
        </div>

        {/* Empty state */}
        {filteredFeatures.length === 0 && (
          <div className="text-center py-16">
            <div className="mb-6">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-blue-100">
                <FontAwesomeIcon
                  icon={faWaveSquare}
                  className="text-blue-500 text-2xl"
                />
              </div>
            </div>
            <h3
              className={`text-xl font-medium text-gray-800 mb-2 ${fontClass}`}
            >
              Your Resonance is Unique
            </h3>
            <p
              className={`max-w-2xl mx-auto text-gray-600 mb-6 ${fontClass}`}
            >
              No features perfectly match your current emotional resonance. Try
              relaxing or adjusting your environment, or ask Ch@ for assistance.
            </p>
            <button
              onClick={() => {
                triggerResonancePulse(currentResonance);
                setResonancePulse(true);
                setTimeout(() => setResonancePulse(false), 1200);
              }}
              className={`px-6 py-3 rounded-full flex items-center mx-auto ${
                resonancePulse
                  ? 'bg-blue-100 text-blue-600'
                  : 'bg-blue-600 hover:bg-blue-700 text-white'
              } transition-colors`}
            >
              <span className={`mr-2 ${fontClass}`}>
                {resonancePulse ? 'Resonating...' : 'Pulse Resonance'}
              </span>
              <div
                className="w-4 h-4 rounded-full"
                style={{
                  backgroundColor: `hsl(${Math.round(
                    currentResonance * 120
                  )}, 70%, 50%)`,
                  boxShadow: resonancePulse
                    ? `0 0 0 0.5rem hsla(${Math.round(
                        currentResonance * 120
                      )}, 70%, 50%, 0.3)`
                    : 'none',
                  transition: 'box-shadow 1s ease-in-out',
                }}
              />
            </button>
          </div>
        )}

        {/* Voice command help */}
        {isVoiceActive && (
          <div className="mt-12 max-w-4xl mx-auto">
            <EmotionalCard className="border border-blue-200">
              <div className="flex items-center">
                <div className="w-3 h-3 rounded-full bg-green-400 animate-pulse mr-3" />
                <p className={`${fontClass} text-gray-700`}>
                  Voice active: Say &quot;next feature&quot;, &quot;previous
                  feature&quot;, or &quot;resonate features&quot;
                </p>
              </div>
            </EmotionalCard>
          </div>
        )}
      </div>
    </section>
  );
};

export default Features;
