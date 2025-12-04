// lib/forum/utils/emotionalFormatter.ts

import Oracle from '../../../agents/Oracle';
import HealAgent from '../../../agents/He@l';

// Safe access shims
const oracleAny: any = Oracle;
const healAny: any = HealAgent;

export const emotionalFormatter = {
  addEmotionalMarkers: (content: string): string => {
    // Extract emotional keywords if Oracle provides method
    const emotionalKeywords: string[] =
      oracleAny?.extractEmotionalKeywords?.(content) ?? [];

    emotionalKeywords.forEach((keyword: string) => {
      const emotion: string | undefined =
        healAny?.getKeywordEmotion?.(keyword);

      const marker = emotion ? `em-${emotion}` : 'em-neutral';

      // Safe replacement of whole word matches
      content = content.replace(
        new RegExp(`\\b${keyword}\\b`, 'gi'),
        `<span class="${marker}">${keyword}</span>`
      );
    });

    return content;
  },

  adjustForResonance: (
    content: string,
    targetResonance: number = 0.6
  ): string => {
    const currentResonance: number =
      oracleAny?.calculateTextResonance?.(content) ?? 0.5;

    if (currentResonance < targetResonance - 0.2) {
      return oracleAny?.stabilizeContent?.(content) ?? content;
    }

    return content;
  },

  formatForEmotionalState: (content: string, state: string): string => {
    const stateMap: Record<string, string> = {
      distressed: emotionalFormatter.simplifyForDistress(content),
      overwhelmed: emotionalFormatter.reduceComplexity(content),
      anxious: emotionalFormatter.addReassurance(content),
      calm: content,
      happy: content,
      neutral: content,
    };

    return stateMap[state] ?? content;
  },

  simplifyForDistress: (content: string): string => {
    const triggerMap: Record<string, string> = {
      problem: 'challenge',
      error: 'situation',
      failure: 'learning opportunity',
      urgent: 'important',
      emergency: 'priority',
    };

    Object.entries(triggerMap).forEach(([trigger, replacement]) => {
      content = content.replace(
        new RegExp(`\\b${trigger}\\b`, 'gi'),
        replacement
      );
    });

    return content
      .split('.')
      .map((sentence) => sentence.trim().substring(0, 120))
      .join('. ');
  },

  reduceComplexity: (content: string): string => {
    // Remove parentheses clauses
    content = content.replace(/\([^)]*\)/g, '');

    // Remove overly long comma clauses
    content = content.replace(/, [^,]{20,}/g, '');

    const complexityMap: Record<string, string> = {
      utilize: 'use',
      individual: 'person',
      commence: 'start',
      terminate: 'end',
      approximately: 'about',
    };

    Object.entries(complexityMap).forEach(([complex, simple]) => {
      content = content.replace(
        new RegExp(`\\b${complex}\\b`, 'gi'),
        simple
      );
    });

    return content;
  },

  addReassurance: (content: string): string => {
    const reassurancePhrases = [
      'Take your time with this',
      'Remember to breathe',
      "You're not alone in this",
      "We're here to help",
      "It's okay to take a break",
    ];

    const phrase =
      reassurancePhrases[
        Math.floor(Math.random() * reassurancePhrases.length)
      ];

    return `${phrase}. ${content}`;
  },
};
