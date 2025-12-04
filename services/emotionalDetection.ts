// services/emotionalDetection.ts

// Emotional detection service
//
// This service provides a lightweight, production-safe way to infer
// an "emotional snapshot" that other parts of the system (Heal, middleware,
// tracking) can use without depending on any external AI provider.
//
// When provided with content, it reuses the forum EmotionAnalysisService
// to keep behaviour consistent across the stack. When called with no
// arguments (as in useEmotionalMonitor), it returns a stable baseline
// snapshot that will *not* spam distress signals.

import { EmotionAnalysisService } from '@/lib/forum/services/EmotionAnalysisService';

export type EmotionalLabel = 'neutral' | 'calm' | 'happy' | 'sad' | 'distressed' | string;

export interface DetectedEmotionalState {
  label: EmotionalLabel;
  intensity: number; // 0–10, where >5 is considered “distressed” in Heal hooks
  timestamp: string;
  source: 'monitor' | 'forum' | 'system' | string;
  meta?: {
    sentimentScore?: number;
    coherence?: number;
    resonanceScore?: number;
    rawLabel?: string;
    channel?: string;
    contentSample?: string;
  };
}

export interface EmotionalDetectionInput {
  content?: string;
  channel?: string;
}

// Map a label from EmotionAnalysisService onto a 0–10 scale
function mapLabelToIntensity(label: string): number {
  const normalised = label.toLowerCase();

  if (normalised === 'distressed') return 9;
  if (normalised === 'sad') return 7;
  if (normalised === 'happy') return 4;
  if (normalised === 'calm') return 3;
  if (normalised === 'neutral') return 3;

  // Unknown labels map to a safe neutral-ish band
  return 4;
}

// Combine label-derived intensity with a resonance score (0–1)
function combineIntensity(labelIntensity: number, resonanceScore: number | undefined): number {
  if (typeof resonanceScore !== 'number' || Number.isNaN(resonanceScore)) {
    return labelIntensity;
  }

  const scaledResonance = Math.round(resonanceScore * 10); // 0–10
  const combined = (labelIntensity * 0.6 + scaledResonance * 0.4);

  // Clamp to 0–10
  return Math.max(0, Math.min(10, Math.round(combined)));
}

/**
 * Core detection function.
 *
 * - With a string argument: treated as content for analysis
 * - With an object: { content, channel }
 * - With no arguments: returns a neutral baseline snapshot
 *
 * In all cases, the returned object includes `.intensity`, which is what
 * useEmotionalMonitor relies on.
 */
export async function detectEmotionalState(
  input?: string | EmotionalDetectionInput
): Promise<DetectedEmotionalState> {
  const timestamp = new Date().toISOString();

  // Normalise input into content + channel
  let content: string | undefined;
  let channel: string | undefined;

  if (typeof input === 'string') {
    content = input;
  } else if (input && typeof input === 'object') {
    content = input.content;
    channel = input.channel;
  }

  // If no content is provided, return a safe neutral baseline
  if (!content || !content.trim()) {
    return {
      label: 'neutral',
      intensity: 3,
      timestamp,
      source: 'monitor',
      meta: {
        channel: channel ?? 'system',
      },
    };
  }

  const service = new EmotionAnalysisService();

  // Use the forum analysis service for consistency
  const emotionLabel = await service.detectEmotionalState(content);
  const resonanceScore = await service.calculateResonanceImpact(content);

  const labelIntensity = mapLabelToIntensity(emotionLabel);
  const intensity = combineIntensity(labelIntensity, resonanceScore);

  return {
    label: emotionLabel,
    intensity,
    timestamp,
    source: channel ?? 'monitor',
    meta: {
      rawLabel: emotionLabel,
      resonanceScore,
      channel: channel ?? 'monitor',
      // short sample only – no full content logging here
      contentSample: content.slice(0, 160),
    },
  };
}

// Default export for convenience
export default detectEmotionalState;
