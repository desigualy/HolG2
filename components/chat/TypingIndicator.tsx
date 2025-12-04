// components/chat/TypingIndicator.tsx
'use client';

import React, { useEffect, useState, useRef } from 'react';
import { useEmotionalResonance } from '../../hooks/emotional/useEmotionalResonance';
import { useCognitiveLoad } from '../../hooks/cognitive/useCognitiveLoad';
import { useDyslexiaFont } from '../../hooks/accessibility/useDyslexiaFont';
import DogsBodLoader from '../DogsBod-i/DogsBodLoader';
import ResonanceIndicator from '../ui/ResonanceIndicator';

const EMOTIONAL_COLORS = {
  calm: 'bg-calm-blue',
  happy: 'bg-calm-green',
  excited: 'bg-calm-yellow',
  confused: 'bg-soft-purple',
  sad: 'bg-soft-blue',
  angry: 'bg-soft-red',
  neutral: 'bg-soft-gray',
};

interface TypingIndicatorProps {
  name?: string;
  isTyping?: boolean;
  emotionalTone?: string;
  resonanceLevel?: number;
  className?: string;
  typingSpeed?: 'slow' | 'medium' | 'fast';
  messagePreview?: string;
  onAnimationComplete?: () => void;
}

export const TypingIndicator = ({
  name = 'Travel Assistant',
  isTyping = false,
  emotionalTone = 'calm',
  resonanceLevel = 0.7,
  className = '',
  typingSpeed = 'medium',
  messagePreview = '',
  onAnimationComplete,
}: TypingIndicatorProps) => {
  const { emotionalState } = useEmotionalResonance();
  const { cognitiveLoad } = useCognitiveLoad();
  const { isDyslexic } = useDyslexiaFont();
  const [dots, setDots] = useState(0);
  const [isVisible, setIsVisible] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const animationRef = useRef<number>();
  const timerRef = useRef<NodeJS.Timeout>();
  const emotionalBg =
    EMOTIONAL_COLORS[emotionalTone as keyof typeof EMOTIONAL_COLORS] ||
    EMOTIONAL_COLORS.calm;

  // Determine animation speed based on typing speed
  const getAnimationSpeed = () => {
    switch (typingSpeed) {
      case 'slow':
        return 800;
      case 'fast':
        return 300;
      default:
        return 500;
    }
  };

  // Handle typing animation
  useEffect(() => {
    if (isTyping) {
      setIsVisible(true);
      setShowPreview(false);

      // Start dot animation
      animationRef.current = window.requestAnimationFrame(() => {
        setDots(1);
      });

      const animate = () => {
        setDots(prev => (prev % 3) + 1);
        animationRef.current = window.requestAnimationFrame(animate);
      };

      animationRef.current = window.requestAnimationFrame(animate);

      // Show preview after delay if messagePreview exists
      if (messagePreview) {
        timerRef.current = setTimeout(() => {
          if (isTyping && cognitiveLoad < 0.7) {
            setShowPreview(true);
          }
        }, 2000);
      }
    } else {
      // Cleanup animation
      if (animationRef.current) {
        window.cancelAnimationFrame(animationRef.current);
      }

      // Handle exit animation
      if (isVisible) {
        setShowPreview(false);
        const exitTimer = setTimeout(() => {
          setIsVisible(false);
          setDots(0);
          if (onAnimationComplete) onAnimationComplete();
        }, 500);

        return () => clearTimeout(exitTimer);
      }
    }

    return () => {
      if (animationRef.current) {
        window.cancelAnimationFrame(animationRef.current);
      }
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, [isTyping, messagePreview, cognitiveLoad, isVisible, onAnimationComplete]);

  // Simplify animation during high cognitive load
  const shouldSimplify = cognitiveLoad > 0.7;
  const dotCount = shouldSimplify ? 3 : dots;

  // Generate dots with animation
  const renderDots = () => {
    return Array.from({ length: 3 }).map((_, i) => (
      <div
        key={i}
        className={`
          w-2 h-2 rounded-full mx-0.5
          ${i < dotCount ? emotionalBg : 'bg-soft-gray'}
          transition-all duration-300
          ${shouldSimplify ? '' : 'animate-pulse'}
        `}
        style={{
          opacity: i < dotCount ? 1 : 0.3,
          animationDelay: `${i * 100}ms`,
        }}
      />
    ));
  };

  if (!isVisible) return null;

  return (
    <div
      className={`
        rounded-lg p-3 max-w-xs transition-all duration-300
        ${className}
        ${isTyping ? 'opacity-100' : 'opacity-0 translate-y-2'}
      `}
      aria-live="polite"
      aria-atomic="true"
    >
      <div className="flex items-start">
        {/* Typing indicator */}
        <div className={`rounded-lg p-3 ${emotionalBg} bg-opacity-20`}>
          <div className="flex items-center">
            {/* Animated dots */}
            <div className="flex mx-1">{renderDots()}</div>

            {/* Agent name */}
            <span
              className={`ml-2 font-medium ${
                isDyslexic ? 'font-dyslexia' : ''
              }`}
            >
              {name} is typing
            </span>
          </div>

          {/* Resonance indicator */}
          {cognitiveLoad < 0.8 && (
            <div className="mt-2">
              {/* ResonanceIndicator pulls current level from context;
                  only pass supported props */}
              <ResonanceIndicator size="small" />
            </div>
          )}
        </div>
      </div>

      {/* Message preview */}
      {showPreview && cognitiveLoad < 0.7 && (
        <div
          className={`
            mt-2 p-3 rounded-lg border border-soft-gray bg-white
            transition-all duration-500
            ${showPreview ? 'opacity-100' : 'opacity-0'}
            ${isDyslexic ? 'font-dyslexia' : ''}
          `}
        >
          <div className="flex items-center">
            {/* DogsBodLoader doesn't take `active` – reuse known-good prop shape */}
            <DogsBodLoader task="MAP_RENDERING" />
            <span className="ml-2 text-soft-gray">Crafting response:</span>
          </div>
          <p className="mt-1 truncate">{messagePreview}</p>
        </div>
      )}

      {/* Cognitive load warning */}
      {cognitiveLoad > 0.7 && (
        <div className="mt-2 text-xs text-soft-gray">
          <p>Resonance load high - simplifying indicators</p>
        </div>
      )}
    </div>
  );
};

// Default export with memoization
export default React.memo(TypingIndicator);
