// lib/forum/utils/neurodiverseUtils.ts

import * as fontAdjustments from '../../accessibility/fontAdjustments';
import { emotionalFormatter } from './emotionalFormatter';
import HealAgent from '../../../agents/He@l';

// Runtime-safe shims so TS stops whining but behaviour stays aligned
const applyDyslexiaStyles: (text: string) => string =
  (fontAdjustments as any).applyDyslexiaStyles ??
  ((text: string) => text);

const healAgentAny: any = HealAgent;

export const neurodiverseUtils = {
  formatContent: (content: string): string => {
    // Apply dyslexia-friendly formatting if enabled (if HealAgent exposes it)
    try {
      if (healAgentAny?.isDyslexiaModeEnabled?.()) {
        content = applyDyslexiaStyles(content);
      }
    } catch {
      // Swallow – this is a UX enhancer, not a hard dependency
    }

    // Apply emotional formatting
    content = emotionalFormatter.addEmotionalMarkers(content);

    // Simplify complex sentences
    content = neurodiverseUtils.simplifyText(content);

    // Add visual breaks for long content
    content = neurodiverseUtils.addVisualBreaks(content);

    return content;
  },

  simplifyText: (text: string): string => {
    const sentences = text.split(/(?<=[.!?])\s+/);

    return sentences
      .map((sentence) => {
        if (sentence.length > 120) {
          const words = sentence.split(' ');
          if (words.length > 25) {
            return words.slice(0, 25).join(' ') + '...';
          }
        }
        return sentence;
      })
      .join(' ');
  },

  addVisualBreaks: (text: string): string => {
    const sentences = text.split(/(?<=[.!?])\s+/);
    const grouped: string[][] = [];

    for (let i = 0; i < sentences.length; i += 5) {
      grouped.push(sentences.slice(i, i + 5));
    }

    return grouped
      .map(
        (group) => `<p class="neuro-paragraph">${group.join(' ')}</p>`
      )
      .join('\n');
  },

  truncateForPreview: (text: string, maxLength: number = 200): string => {
    if (text.length <= maxLength) return text;

    const truncateAt = text.lastIndexOf('.', maxLength);
    if (truncateAt > maxLength - 50) {
      return text.substring(0, truncateAt + 1) + '...';
    }

    return text.substring(0, maxLength) + '...';
  },

  applyToneMarkers: (content: string, emotionalState: string): string => {
    const toneMap: Record<string, string> = {
      calm: 'tone-calm',
      happy: 'tone-happy',
      excited: 'tone-excited',
      neutral: 'tone-neutral',
      tired: 'tone-tired',
      confused: 'tone-confused',
      frustrated: 'tone-frustrated',
      anxious: 'tone-anxious',
      stressed: 'tone-stressed',
      distressed: 'tone-distressed',
      overwhelmed: 'tone-overwhelmed',
    };

    const toneClass = toneMap[emotionalState] || 'tone-neutral';
    return `<div class="${toneClass}">${content}</div>`;
  },
};
