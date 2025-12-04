// components/hero/HeroContent.tsx
'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useDyslexiaFont } from '@/hooks/accessibility/useDyslexiaFont';
import { useEmotionalResonance } from '@/hooks/emotional/useEmotionalResonance';
import useVoiceNav from '@/hooks/accessibility/useVoiceNav';
import GentleTitle from '@/components/ui/GentleTitle';
import { CalmSection, EmotionalCard } from '../ui';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faMagnifyingGlass,
  faCompass,
  faCalendarDays,
  faUsers,
  faWaveSquare,
} from '@fortawesome/free-solid-svg-icons';

interface HeroContentProps {
  title: string;
  subtitle: string;
  onSearch?: (query: string) => void;
  onVoiceSearch?: () => void;
  resonanceSensitivity?: number; // 1-10 scale
}

const HeroContent: React.FC<HeroContentProps> = ({
  title,
  subtitle,
  onSearch,
  onVoiceSearch,
  resonanceSensitivity = 6,
}) => {
  const { isDyslexic } = useDyslexiaFont();
  const { currentResonance } = useEmotionalResonance();

  // useVoiceNav default export – API: { isVoiceActive, setIsVoiceActive, registerCommand, unregisterCommand, processCommand }
  const { isVoiceActive, registerCommand, unregisterCommand } = useVoiceNav();

  const [searchQuery, setSearchQuery] = useState('');
  const [isResonating, setIsResonating] = useState(false);
  const [activeSuggestion, setActiveSuggestion] = useState(0);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const fontClass = isDyslexic
    ? 'font-opendyslexic leading-relaxed'
    : 'font-sans';

  // Emotional resonance suggestions
  const RESONANCE_SUGGESTIONS = [
    { icon: faCompass, text: 'Calm beach retreat', resonance: 0.8 },
    { icon: faWaveSquare, text: 'Forest sound bathing', resonance: 0.9 },
    { icon: faCalendarDays, text: 'Mindful weekend getaway', resonance: 0.7 },
    { icon: faUsers, text: 'Gentle group meditation', resonance: 0.85 },
  ];

  // Filter suggestions based on resonance (kept simple and tight)
  const filteredSuggestions = RESONANCE_SUGGESTIONS.filter(
    suggestion => Math.abs(suggestion.resonance - currentResonance) < 0.25,
  );

  // Voice command wiring – using the actual hook API
  useEffect(() => {
    // Voice engine will decide how to route args; we just accept the first as a string
    registerCommand('hero.content.searchFor', (query: string) => {
      if (!onSearch || typeof query !== 'string') return;
      const trimmed = query.trim();
      if (!trimmed) return;

      setSearchQuery(trimmed);
      setTimeout(() => onSearch(trimmed), 300);
    });

    registerCommand('hero.content.focusSearch', () => {
      searchInputRef.current?.focus();
    });

    registerCommand('hero.content.showSuggestions', () => {
      setActiveSuggestion(1);
    });

    return () => {
      unregisterCommand('hero.content.searchFor');
      unregisterCommand('hero.content.focusSearch');
      unregisterCommand('hero.content.showSuggestions');
    };
  }, [registerCommand, unregisterCommand, onSearch]);

  // Handle search submission
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!onSearch) return;

    const trimmed = searchQuery.trim();
    if (!trimmed) return;

    onSearch(trimmed);
  };

  // Handle resonance pulse effect (purely visual now)
  const handleResonancePulse = () => {
    setIsResonating(true);

    setTimeout(() => {
      setIsResonating(false);
    }, 1200);
  };

  // Handle suggestion click
  const handleSuggestionClick = (suggestion: string) => {
    setSearchQuery(suggestion);
    if (onSearch) onSearch(suggestion);
  };

  // Handle voice search click
  const handleVoiceSearch = () => {
    if (onVoiceSearch) {
      onVoiceSearch();
    }
  };

  // Calculate animation intensity based on resonance (visual only)
  const getPulseIntensity = () => {
    return Math.max(0.3, currentResonance * 1.5);
  };

  return (
    <CalmSection
      title={title}
      aria-labelledby="hero-title"
      aria-describedby="hero-subtitle"
    >
      <div className="relative z-10 h-full flex flex-col justify-center px-4 md:px-8">
        <div className="max-w-4xl mx-auto w-full">
          <div
            className={`text-center mb-8 transition-all duration-1000 ${
              isResonating ? 'scale-105' : 'scale-100'
            }`}
          >
            <div id="hero-title">
              <GentleTitle
                level={1}
                className={`text-white mb-4 ${
                  isResonating ? 'text-shadow-pulse' : 'text-shadow-gentle'
                }`}
              >
                {title}
              </GentleTitle>
            </div>

            <p
              id="hero-subtitle"
              className={`text-xl md:text-2xl text-white/90 max-w-2xl mx-auto ${fontClass}`}
            >
              {subtitle}
            </p>
          </div>

          {/* Search bar */}
          <form
            onSubmit={handleSearch}
            className="bg-white/90 backdrop-blur-sm rounded-xl shadow-lg p-1 mb-8 max-w-2xl mx-auto"
          >
            <div className="flex">
              <div className="relative flex-1">
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  placeholder="Where does your heart need to wander?"
                  aria-label="Search for journeys"
                  className={`w-full py-4 pl-12 pr-4 rounded-l-xl border-0 focus:ring-2 focus:ring-blue-300 ${fontClass}`}
                />
                <FontAwesomeIcon
                  icon={faMagnifyingGlass}
                  className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 text-xl"
                />
              </div>

              <button
                type="submit"
                className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-4 rounded-r-xl transition-colors"
                aria-label="Search journeys"
              >
                Find Journeys
              </button>
            </div>
          </form>

          {/* Voice + resonance controls */}
          <div className="flex flex-col items-center gap-4 mb-10">
            <button
              onClick={handleVoiceSearch}
              className="flex items-center bg-white/20 hover:bg-white/30 text-white backdrop-blur-sm px-6 py-3 rounded-full transition-colors"
              aria-label="Search with voice"
            >
              <span className={`mr-2 ${fontClass}`}>Or speak your journey</span>
              <div
                className={`w-3 h-3 rounded-full ${
                  isVoiceActive ? 'bg-green-400 animate-pulse' : 'bg-white'
                }`}
              />
            </button>

            <button
              onClick={handleResonancePulse}
              className={`flex items-center px-4 py-2 rounded-full ${
                isResonating
                  ? 'bg-white text-blue-600'
                  : 'bg-white/10 hover:bg-white/20 text-white'
              } transition-all duration-500`}
              aria-label="Resonate with current emotional state"
            >
              <span className={`mr-2 ${fontClass}`}>
                {isResonating ? 'Resonating...' : 'Pulse with Resonance'}
              </span>
              <div
                className="w-4 h-4 rounded-full"
                style={{
                  backgroundColor: `hsl(${Math.round(
                    currentResonance * 120,
                  )}, 70%, 60%)`,
                  boxShadow: isResonating
                    ? `0 0 0 ${getPulseIntensity()}rem hsla(${Math.round(
                        currentResonance * 120,
                      )}, 70%, 60%, 0.3)`
                    : 'none',
                  transition: 'box-shadow 1s ease-in-out',
                }}
              />
            </button>
          </div>

          {/* Resonance-based suggestions */}
          {filteredSuggestions.length > 0 && (
            <div className="max-w-3xl mx-auto">
              <h2
                className={`text-center text-white/90 mb-4 text-lg ${fontClass}`}
              >
                Journeys matching your resonance
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {filteredSuggestions.map((suggestion, index) => (
                  <button
                    key={index}
                    onClick={() => handleSuggestionClick(suggestion.text)}
                    className={`bg-white/10 backdrop-blur-sm hover:bg-white/20 border border-white/20 rounded-xl p-4 text-left transition-all duration-300 ${
                      activeSuggestion === index + 1 ? 'ring-2 ring-white' : ''
                    }`}
                    onMouseEnter={() => setActiveSuggestion(index + 1)}
                    onFocus={() => setActiveSuggestion(index + 1)}
                  >
                    <FontAwesomeIcon
                      icon={suggestion.icon}
                      className="text-white mb-3 text-xl"
                    />
                    <p className={`text-white ${fontClass}`}>
                      {suggestion.text}
                    </p>
                    <div className="flex items-center mt-2">
                      <div
                        className="w-2 h-2 rounded-full mr-2"
                        style={{
                          backgroundColor: `hsl(${Math.round(
                            suggestion.resonance * 120,
                          )}, 70%, 60%)`,
                        }}
                      />
                      <span className="text-xs text-white/70">
                        {Math.round(suggestion.resonance * 100)}% match
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Voice command help */}
          {isVoiceActive && (
            <EmotionalCard className="mt-8 max-w-2xl mx-auto bg-white/10 border-white/20">
              <div className="flex items-center">
                <div className="w-3 h-3 rounded-full bg-green-400 animate-pulse mr-3" />
                <p className={`text-white ${fontClass}`}>
                  Voice active: Say &quot;search for [destination]&quot;,
                  &quot;focus search&quot;, or &quot;show suggestions&quot;
                </p>
              </div>
            </EmotionalCard>
          )}
        </div>

        {/* Resonance indicator */}
        <div
          className={`absolute bottom-8 left-1/2 transform -translate-x-1/2 px-4 py-2 bg-black/30 backdrop-blur-sm rounded-full text-white text-sm flex items-center ${fontClass}`}
        >
          <span>Your emotional resonance:</span>
          <div
            className="ml-2 w-3 h-3 rounded-full"
            style={{
              backgroundColor: `hsl(${Math.round(
                currentResonance * 120,
              )}, 70%, 60%)`,
            }}
          />
          <span className="ml-1 font-medium">
            {Math.round(currentResonance * 100)}%
          </span>
        </div>
      </div>
    </CalmSection>
  );
};

export default HeroContent;
