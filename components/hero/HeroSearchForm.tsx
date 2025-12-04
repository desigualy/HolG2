// components/Hero/HeroSearchForm.tsx
'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useDyslexiaFont } from '@/hooks/accessibility/useDyslexiaFont';
import { useEmotionalResonance } from '@/hooks/emotional/useEmotionalResonance';
import useVoiceNav from '@/hooks/accessibility/useVoiceNav';
import { EmotionalCard } from '../ui';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faMagnifyingGlass,
  faMicrophone,
  faMicrophoneSlash,
  faCompass,
  faWaveSquare,
  faCalendarDays,
  faUsers,
  faSpinner,
  faCheckCircle,
} from '@fortawesome/free-solid-svg-icons';

interface HeroSearchFormProps {
  onSearch: (query: string) => void;
  onVoiceSearch: () => Promise<string>;
  placeholder?: string;
  className?: string;
  initialValue?: string;
  resonanceSensitivity?: number; // 1-10 scale
}

const HeroSearchForm: React.FC<HeroSearchFormProps> = ({
  onSearch,
  onVoiceSearch,
  placeholder = 'Where does your heart need to wander?',
  className = '',
  initialValue = '',
  resonanceSensitivity = 6,
}) => {
  const { isDyslexic } = useDyslexiaFont();
  const { currentResonance } = useEmotionalResonance();

  // useVoiceNav actually exposes: isVoiceActive, setIsVoiceActive, registerCommand, unregisterCommand, processCommand
  const { isVoiceActive, registerCommand, unregisterCommand } = useVoiceNav();

  const [searchQuery, setSearchQuery] = useState(initialValue);
  const [isListening, setIsListening] = useState(false);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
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

  // Filter suggestions based on resonance
  const filteredSuggestions = RESONANCE_SUGGESTIONS.filter(
    suggestion =>
      Math.abs(suggestion.resonance - currentResonance) <
      1.1 - resonanceSensitivity / 10,
  );

  // Handle voice search result
  const handleVoiceSearchResult = (result: string) => {
    if (!result.trim()) return;

    setSearchQuery(result);
    setIsProcessing(true);

    // Gentle delay before search to show processing state
    setTimeout(() => {
      onSearch(result.trim());
      setIsProcessing(false);
    }, 800);
  };

  // Register voice commands using the real API: registerCommand/unregisterCommand
  useEffect(() => {
    // Treat these string keys as the "command names" understood by the nav layer
    registerCommand('hero.searchFor', (query: string) => {
      if (typeof query === 'string') {
        handleVoiceSearchResult(query);
      }
    });

    registerCommand('hero.focusSearch', () => {
      searchInputRef.current?.focus();
    });

    registerCommand('hero.startVoiceSearch', () => {
      void handleVoiceSearch();
    });

    registerCommand('hero.showSuggestions', () => {
      setShowSuggestions(true);
    });

    registerCommand('hero.hideSuggestions', () => {
      setShowSuggestions(false);
    });

    return () => {
      unregisterCommand('hero.searchFor');
      unregisterCommand('hero.focusSearch');
      unregisterCommand('hero.startVoiceSearch');
      unregisterCommand('hero.showSuggestions');
      unregisterCommand('hero.hideSuggestions');
    };
  }, [registerCommand, unregisterCommand]);

  // Handle search submission
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      onSearch(searchQuery.trim());
    }
  };

  // Handle voice search activation
  const handleVoiceSearch = async () => {
    if (isListening) return;

    try {
      setIsListening(true);
      setVoiceError(null);

      const result = await onVoiceSearch();
      handleVoiceSearchResult(result);
    } catch (err) {
      console.error('Voice search failed', err);
      setVoiceError(
        'Voice connection gently interrupted. Please try again.',
      );
    } finally {
      setIsListening(false);
    }
  };

  // Handle suggestion click
  const handleSuggestionClick = (suggestion: string) => {
    setSearchQuery(suggestion);
    onSearch(suggestion);
    setShowSuggestions(false);
  };

  // Handle keyboard navigation for suggestions
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!showSuggestions || filteredSuggestions.length === 0) return;

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setActiveSuggestion(prev =>
          Math.min(prev + 1, filteredSuggestions.length),
        );
        break;
      case 'ArrowUp':
        e.preventDefault();
        setActiveSuggestion(prev => Math.max(prev - 1, 0));
        break;
      case 'Enter':
        e.preventDefault();
        if (
          activeSuggestion > 0 &&
          activeSuggestion <= filteredSuggestions.length
        ) {
          handleSuggestionClick(
            filteredSuggestions[activeSuggestion - 1].text,
          );
        }
        break;
      case 'Escape':
        e.preventDefault();
        setShowSuggestions(false);
        break;
    }
  };

  // Focus input when suggestions are shown
  useEffect(() => {
    if (showSuggestions) {
      searchInputRef.current?.focus();
    }
  }, [showSuggestions]);

  // Calculate resonance color
  const getResonanceColor = () => {
    const hue = Math.round(currentResonance * 120); // 0 (red) to 120 (green)
    return `hsl(${hue}, 70%, 60%)`;
  };

  return (
    <div className={`w-full max-w-2xl mx-auto ${className}`}>
      <form
        onSubmit={handleSearch}
        className="bg-white/90 backdrop-blur-sm rounded-xl shadow-lg overflow-hidden"
      >
        <div className="flex">
          <div className="relative flex-1">
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              onFocus={() => setShowSuggestions(true)}
              onKeyDown={handleKeyDown}
              placeholder={placeholder}
              aria-label="Search for journeys"
              className={`w-full py-4 pl-12 pr-4 border-0 focus:ring-0 ${fontClass}`}
              disabled={isProcessing}
              aria-disabled={isProcessing}
              aria-describedby="voice-status"
            />
            <FontAwesomeIcon
              icon={faMagnifyingGlass}
              className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 text-xl"
            />

            <button
              type="button"
              onClick={handleVoiceSearch}
              disabled={isListening || isProcessing}
              aria-disabled={isListening || isProcessing}
              aria-label={isListening ? 'Listening...' : 'Start voice search'}
              className={`absolute right-4 top-1/2 transform -translate-y-1/2 p-2 rounded-full transition-all ${
                isListening
                  ? 'text-red-500 bg-red-100 animate-pulse'
                  : 'text-gray-500 hover:text-blue-600 hover:bg-blue-50'
              }`}
            >
              <FontAwesomeIcon
                icon={isListening ? faMicrophone : faMicrophoneSlash}
                className="text-xl"
              />
            </button>
          </div>

          <button
            type="submit"
            disabled={isProcessing}
            aria-disabled={isProcessing}
            className={`flex items-center justify-center px-6 py-4 transition-colors min-w-[120px] ${
              isProcessing
                ? 'bg-blue-400 cursor-not-allowed'
                : 'bg-blue-600 hover:bg-blue-700'
            } text-white`}
            aria-label={isProcessing ? 'Processing search' : 'Search journeys'}
          >
            {isProcessing ? (
              <>
                <FontAwesomeIcon icon={faSpinner} spin className="mr-2" />
                <span className={fontClass}>Finding</span>
              </>
            ) : (
              <>
                <FontAwesomeIcon
                  icon={faMagnifyingGlass}
                  className="mr-2"
                />
                <span className={fontClass}>Search</span>
              </>
            )}
          </button>
        </div>
      </form>

      {/* Voice status indicator */}
      {isListening && (
        <div className="mt-3 flex justify-center">
          <EmotionalCard className="py-2 px-4">
            <div className="flex items-center">
              <div className="w-3 h-3 rounded-full bg-red-500 animate-pulse mr-2" />
              <p className={`${fontClass} text-gray-700`}>
                Listening gently... Speak now
              </p>
            </div>
          </EmotionalCard>
        </div>
      )}

      {/* Voice error message */}
      {voiceError && (
        <div className="mt-3 flex justify-center">
          <EmotionalCard className="py-2 px-4">
            <div className="flex items-center">
              <FontAwesomeIcon
                icon={faMicrophoneSlash}
                className="text-amber-500 mr-2"
              />
              <p className={`${fontClass} text-amber-700`}>{voiceError}</p>
            </div>
          </EmotionalCard>
        </div>
      )}

      {/* Resonance-based suggestions */}
      {showSuggestions && filteredSuggestions.length > 0 && (
        <div className="mt-4 bg-white/90 backdrop-blur-sm rounded-xl shadow-lg overflow-hidden">
          <div className="p-4 border-b border-gray-200">
            <h2 className={`${fontClass} text-gray-700 font-medium`}>
              Journeys matching your resonance
            </h2>
          </div>

          <ul className="divide-y divide-gray-100">
            {filteredSuggestions.map((suggestion, index) => (
              <li key={index}>
                <button
                  onClick={() => handleSuggestionClick(suggestion.text)}
                  onMouseEnter={() => setActiveSuggestion(index + 1)}
                  className={`w-full text-left p-4 transition-colors ${
                    activeSuggestion === index + 1
                      ? 'bg-blue-50'
                      : 'hover:bg-gray-50'
                  }`}
                  aria-label={`Select: ${suggestion.text}`}
                >
                  <div className="flex items-start">
                    <FontAwesomeIcon
                      icon={suggestion.icon}
                      className="text-blue-500 mt-1 mr-3 text-lg"
                    />
                    <div className="flex-1">
                      <p className={`${fontClass} text-gray-800`}>
                        {suggestion.text}
                      </p>
                      <div className="flex items-center mt-1">
                        <div
                          className="w-2 h-2 rounded-full mr-2"
                          style={{
                            backgroundColor: getResonanceColor(),
                          }}
                        />
                        <span
                          className={`${fontClass} text-sm text-gray-500`}
                        >
                          {Math.round(suggestion.resonance * 100)}% resonance
                          match
                        </span>
                      </div>
                    </div>
                    {activeSuggestion === index + 1 && (
                      <FontAwesomeIcon
                        icon={faCheckCircle}
                        className="text-green-500 ml-2"
                      />
                    )}
                  </div>
                </button>
              </li>
            ))}
          </ul>

          <div className="p-3 bg-gray-50 text-center">
            <button
              onClick={() => setShowSuggestions(false)}
              className={`${fontClass} text-sm text-gray-600 hover:text-gray-800`}
            >
              Hide suggestions
            </button>
          </div>
        </div>
      )}

      {/* Voice command help */}
      {isVoiceActive && !isListening && (
        <div className="mt-4 flex justify-center">
          <EmotionalCard className="py-2 px-4 bg-white/20 backdrop-blur-sm border-white/30">
            <div className="flex items-center">
              <div className="w-3 h-3 rounded-full bg-green-400 animate-pulse mr-2" />
              <p className={`${fontClass} text-white`}>
                Voice active: Say &quot;search for [destination]&quot;, &quot;focus
                search&quot;, or &quot;start voice search&quot;
              </p>
            </div>
          </EmotionalCard>
        </div>
      )}
    </div>
  );
};

export default HeroSearchForm;
