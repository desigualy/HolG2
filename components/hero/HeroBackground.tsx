// components/Hero/HeroBackground.tsx
'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useDyslexiaFont } from '@/hooks/accessibility/useDyslexiaFont';
import { useEmotionalResonance } from '@/hooks/emotional/useEmotionalResonance';
import GentleTitle from '@/components/ui/GentleTitle';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faPause,
  faPlay,
  faWaveSquare,
  faSun,
  faMoon,
  faCloudSun,
  faCloudMoon,
} from '@fortawesome/free-solid-svg-icons';

// Emotional resonance to color mapping
const RESONANCE_COLORS = [
  { min: 0.0, max: 0.2, day: '#ff9a9e', night: '#a18cd1' }, // Stressed - warm/cool
  { min: 0.2, max: 0.4, day: '#fad0c4', night: '#fbc2eb' }, // Tense - soft warm/soft cool
  { min: 0.4, max: 0.6, day: '#a1c4fd', night: '#c2e9fb' }, // Neutral - calm blues
  { min: 0.6, max: 0.8, day: '#d4fc79', night: '#96e6a1' }, // Calm - soft greens
  { min: 0.8, max: 1.0, day: '#fdfd96', night: '#84fab0' }, // Joyful - warm yellows/bright greens
];

interface HeroBackgroundProps {
  children: React.ReactNode;
  mode?: 'day' | 'night' | 'auto';
  animation?: 'waves' | 'particles' | 'gradient' | 'none';
  initialAnimationSpeed?: number; // 1-10 scale
}

const HeroBackground: React.FC<HeroBackgroundProps> = ({
  children,
  mode = 'auto',
  animation = 'waves',
  initialAnimationSpeed = 4,
}) => {
  const { isDyslexic } = useDyslexiaFont();
  const { currentResonance } = useEmotionalResonance();
  const [isPlaying, setIsPlaying] = useState(true);
  const [animationSpeed, setAnimationSpeed] =
    useState<number>(initialAnimationSpeed);
  const [timeMode, setTimeMode] = useState<'day' | 'night'>(
    mode === 'auto' ? getTimeOfDay() : mode,
  );
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const fontClass = isDyslexic
    ? 'font-opendyslexic leading-relaxed'
    : 'font-sans';

  // Get time-appropriate color based on resonance
  const getBgColor = () => {
    const colorSet =
      RESONANCE_COLORS.find(
        range =>
          currentResonance >= range.min && currentResonance <= range.max,
      ) || RESONANCE_COLORS[2]; // Default to neutral

    return timeMode === 'day' ? colorSet.day : colorSet.night;
  };

  // Determine time of day for auto mode
  function getTimeOfDay(): 'day' | 'night' {
    const hours = new Date().getHours();
    return hours >= 6 && hours < 18 ? 'day' : 'night';
  }

  // Initialize background animation
  useEffect(() => {
    if (animation === 'none' || !isPlaying) return;
    if (!canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    let animationFrame: number;
    const particles: {
      x: number;
      y: number;
      size: number;
      speedX: number;
      speedY: number;
      color: string;
    }[] = [];
    const waves: {
      y: number;
      amplitude: number;
      frequency: number;
      phase: number;
      color: string;
    }[] = [];
    const bgColor = getBgColor();

    // Create particles for particle animation
    if (animation === 'particles') {
      const particleCount = Math.min(
        100,
        Math.floor((canvas.width * canvas.height) / 5000),
      );

      for (let i = 0; i < particleCount; i++) {
        particles.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          size: Math.random() * 3 + 1,
          speedX: (Math.random() - 0.5) * (0.5 + animationSpeed / 20),
          speedY: (Math.random() - 0.5) * (0.5 + animationSpeed / 20),
          color: `rgba(255, 255, 255, ${Math.random() * 0.3 + 0.1})`,
        });
      }
    }

    // Create waves for wave animation
    if (animation === 'waves') {
      const waveCount = 3 + Math.floor(animationSpeed / 3);

      for (let i = 0; i < waveCount; i++) {
        waves.push({
          y: canvas.height - (i * canvas.height) / (waveCount + 1),
          amplitude: (Math.random() * 30 + 20) * (animationSpeed / 10),
          frequency: Math.random() * 0.02 + 0.005,
          phase: Math.random() * Math.PI * 2,
          color: `rgba(255, 255, 255, ${0.05 + i * 0.05})`,
        });
      }
    }

    // Animation loop
    const animate = () => {
      if (!isPlaying) return;

      ctx.fillStyle = bgColor;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Particle animation
      if (animation === 'particles') {
        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];

          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fillStyle = p.color;
          ctx.fill();

          p.x += p.speedX;
          p.y += p.speedY;

          if (p.x < 0 || p.x > canvas.width) p.speedX *= -1;
          if (p.y < 0 || p.y > canvas.height) p.speedY *= -1;
        }
      }

      // Wave animation
      if (animation === 'waves') {
        for (let i = 0; i < waves.length; i++) {
          const wave = waves[i];
          wave.phase += 0.02 * (animationSpeed / 5);

          ctx.beginPath();
          ctx.moveTo(0, wave.y);

          for (let x = 0; x < canvas.width; x += 10) {
            const y =
              wave.y +
              Math.sin(x * wave.frequency + wave.phase) * wave.amplitude;
            ctx.lineTo(x, y);
          }

          ctx.lineTo(canvas.width, canvas.height);
          ctx.lineTo(0, canvas.height);
          ctx.closePath();

          ctx.fillStyle = wave.color;
          ctx.fill();
        }
      }

      // Gradient animation
      if (animation === 'gradient') {
        const gradient = ctx.createLinearGradient(
          0,
          0,
          canvas.width,
          canvas.height,
        );
        gradient.addColorStop(0, bgColor);
        gradient.addColorStop(
          1,
          timeMode === 'day' ? '#fbc2eb' : '#a6c1ee',
        );

        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }

      animationFrame = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      cancelAnimationFrame(animationFrame);
    };
  }, [animation, isPlaying, animationSpeed, timeMode, currentResonance]);

  // Update time mode for auto
  useEffect(() => {
    if (mode !== 'auto') return;

    const updateTimeMode = () => {
      setTimeMode(getTimeOfDay());
    };

    updateTimeMode();
    const interval = setInterval(updateTimeMode, 60000); // Update every minute

    return () => clearInterval(interval);
  }, [mode]);

  // Handle window resize
  useEffect(() => {
    const handleResize = () => {
      if (canvasRef.current) {
        canvasRef.current.width = window.innerWidth;
        canvasRef.current.height = window.innerHeight;
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Get animation icon based on type
  const getAnimationIcon = () => {
    switch (animation) {
      case 'waves':
        return faWaveSquare;
      case 'particles':
        return faCloudSun;
      case 'gradient':
        return timeMode === 'day' ? faSun : faMoon;
      default:
        return faWaveSquare;
    }
  };

  return (
    <div
      className="relative w-full h-screen overflow-hidden"
      style={{
        backgroundColor: animation === 'none' ? getBgColor() : 'transparent',
      }}
    >
      {/* Canvas for animations */}
      {animation !== 'none' && (
        <canvas
          ref={canvasRef}
          className="absolute top-0 left-0 w-full h-full"
          aria-hidden="true"
        />
      )}

      {/* Overlay for better text contrast */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/10 to-black/30" />

      {/* Content container */}
      <div className="relative z-10 h-full flex flex-col">{children}</div>

      {/* Animation controls */}
      <div className="absolute bottom-4 right-4 z-20 bg-black/30 backdrop-blur-sm rounded-full p-2 flex items-center gap-2">
        <button
          onClick={() => setIsPlaying(!isPlaying)}
          className="w-8 h-8 flex items-center justify-center rounded-full bg-white/20 hover:bg.white/30 text-white transition-colors"
          aria-label={
            isPlaying
              ? 'Pause background animation'
              : 'Play background animation'
          }
        >
          <FontAwesomeIcon icon={isPlaying ? faPause : faPlay} size="xs" />
        </button>

        <div className="flex items-center gap-1">
          <button
            onClick={() => setAnimationSpeed(Math.max(1, animationSpeed - 1))}
            className="w-6 h-6 flex items-center justify-center rounded-full bg-white/10 text-white text-xs"
            aria-label="Decrease animation speed"
            disabled={animationSpeed <= 1}
            aria-disabled={animationSpeed <= 1}
          >
            -
          </button>

          <div className="w-8 text-center text-white text-xs">
            <FontAwesomeIcon icon={getAnimationIcon()} className="mr-1" />
            {animationSpeed}
          </div>

          <button
            onClick={() => setAnimationSpeed(Math.min(10, animationSpeed + 1))}
            className="w-6 h-6 flex items-center justify-center rounded-full bg-white/10 text-white text-xs"
            aria-label="Increase animation speed"
            disabled={animationSpeed >= 10}
            aria-disabled={animationSpeed >= 10}
          >
            +
          </button>
        </div>

        {mode === 'auto' && (
          <div className="ml-2 px-2 py-1 bg-white/20 text-white rounded-full text-xs flex items-center">
            <FontAwesomeIcon
              icon={timeMode === 'day' ? faCloudSun : faCloudMoon}
              className="mr-1"
            />
            {timeMode === 'day' ? 'Day' : 'Night'}
          </div>
        )}
      </div>

      {/* Resonance indicator */}
      <div className="absolute top-4 right-4 z-20 bg-black/30 backdrop-blur-sm rounded-full px-3 py-1 text-white text-sm flex items-center">
        <span className={fontClass}>Resonance:</span>
        <div
          className="ml-2 w-3 h-3 rounded-full"
          style={{
            backgroundColor: getBgColor(),
          }}
        />
        <span className="ml-1 font-medium">
          {Math.round(currentResonance * 100)}%
        </span>
      </div>

      {/* Information tooltip */}
      <div className="absolute bottom-4 left-4 z-20 max-w-xs bg-black/30 backdrop-blur-sm rounded-lg p-3 text-white text-sm">
        <GentleTitle level={3} className="text-white !text-base">
          Gentle Background
        </GentleTitle>
        <p className={`mt-1 ${fontClass}`}>
          This background adapts to your emotional resonance and time of day.
          You can adjust or pause the animation using the controls.
        </p>
      </div>
    </div>
  );
};

export default HeroBackground;
