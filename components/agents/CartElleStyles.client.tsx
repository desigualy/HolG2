'use client';

import styled, { keyframes } from 'styled-components';

// --- Pulse keyframes --------------------------------------------------------

const pulseCalm = keyframes`
  0% { opacity: 0.4; }
  50% { opacity: 0.8; }
  100% { opacity: 0.4; }
`;

const pulseEnergetic = keyframes`
  0% { opacity: 0.6; transform: scale(1); }
  50% { opacity: 1; transform: scale(1.02); }
  100% { opacity: 0.6; transform: scale(1); }
`;

const pulseContemplative = keyframes`
  0% { opacity: 0.3; }
  70% { opacity: 0.7; }
  100% { opacity: 0.3; }
`;

const pulseSocial = keyframes`
  0% { opacity: 0.5; transform: translateY(0); }
  50% { opacity: 0.8; transform: translateY(-3px); }
  100% { opacity: 0.5; transform: translateY(0); }
`;

// Typed map of mood → keyframes
const pulseMap = {
  calm: pulseCalm,
  energetic: pulseEnergetic,
  contemplative: pulseContemplative,
  social: pulseSocial,
} as const;

type CartElleMood = keyof typeof pulseMap;

// Explicit pulse intervals for each mood (ms)
const PULSE_INTERVALS: Record<CartElleMood, number> = {
  calm: 7000,
  energetic: 3500,
  contemplative: 9000,
  social: 5000,
};

// --- Styled overlay ---------------------------------------------------------

export const PulseOverlay = styled.div<{
  phase: number;
  mood: CartElleMood;
}>`
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 100;

  animation: ${({ mood }) => pulseMap[mood]}
    ${({ mood }) => PULSE_INTERVALS[mood] / 1000}s infinite;
  transition: opacity 1.2s ease;

  .cartelle-metadata {
    background: rgba(245, 240, 235, 0.85);
    padding: 1.2rem;
    border-radius: 8px;
    max-width: 320px;
    font-family: ${({ theme }) =>
      // theme typing isn’t extended; be pragmatic
      ((theme as any).fonts?.dyslexia as string) || 'system-ui'};
    line-height: 1.6;
    color: #3a2e2a;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);

    p {
      margin-bottom: 1rem;
      font-size: 1.1rem;
    }
  }

  .atmospheric-details {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 0.5rem;
    font-size: 0.9rem;
    opacity: 0.8;
  }

  .mapling-trigger {
    pointer-events: all;
    margin-top: 1rem;
    background: rgba(175, 150, 130, 0.25);
    border: 1px solid #a9927e;
    color: #5e4c3d;
    padding: 0.5rem 1rem;
    border-radius: 4px;
    cursor: pointer;
    transition: all 0.3s ease;
    font-family: inherit;

    &:hover {
      background: rgba(175, 150, 130, 0.4);
    }

    &:focus {
      outline: 2px solid #d4a86c;
    }
  }
`;

export default PulseOverlay;
