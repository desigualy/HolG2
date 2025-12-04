// lib/forum/services/EmotionAnalysisService.ts

import { neurodiverseTime } from '../../../utils/neurodiverseTime';

// -----------------------------
// Lightweight analysis helpers
// -----------------------------

// Very simple keyword-based sentiment estimate.
// Real runtime version can plug into DeepSeek later.
function estimateSentiment(text: string): number {
  const positive = ['love', 'great', 'good', 'happy', 'calm', 'peace'];
  const negative = ['hate', 'bad', 'angry', 'sad', 'upset', 'stress'];

  let score = 0;

  for (const word of positive) if (text.includes(word)) score += 1;
  for (const word of negative) if (text.includes(word)) score -= 1;

  // Map rough -5..5 to -1..1
  return Math.max(-1, Math.min(1, score / 5));
}

// Simple coherence score: long rambling text lowers coherence
function estimateCoherence(text: string): number {
  const words = text.trim().split(/\s+/);
  if (words.length < 20) return 0.8;

  if (words.length > 200) return 0.3;
  return 0.5;
}

// Approx voice "resonance" signal from filename or URL patterns
function fakeVoiceResonance(audioUrl: string): number {
  if (audioUrl.includes('calm')) return 0.7;
  if (audioUrl.includes('angry')) return 0.2;
  return 0.5;
}

// Combine two resonance-like numbers
function combineResonance(a: number, b: number): number {
  return Math.max(0, Math.min(1, (a + b) / 2));
}

// Derive dominant emotional state
function inferEmotion(analysis: any): string {
  const s = analysis.sentimentScore ?? 0;
  const c = analysis.coherence ?? 0;

  if (s <= -0.5 && c < 0.5) return 'distressed';
  if (s <= -0.3) return 'sad';
  if (s >= 0.6) return 'happy';
  if (s >= 0.2) return 'calm';
  return 'neutral';
}

// Derive resonance impact (0–1 scale)
function calculateResonanceImpact(analysis: any): number {
  const s = analysis.sentimentScore ?? 0;
  const c = analysis.coherence ?? 0;
  return Math.max(0, Math.min(1, (s + 1) / 2 * c));
}

// Apply stabilization to content if resonance is low
function stabilizeContent(content: string): string {
  return `🟦 [Stabilized] ${content}`;
}

// -----------------------------
// MAIN SERVICE
// -----------------------------

export class EmotionAnalysisService {
  async analyzeText(text: string): Promise<any> {
    const sentimentScore = estimateSentiment(text);
    const coherence = estimateCoherence(text);

    return {
      sentimentScore,
      coherence,
      resonanceScore: calculateResonanceImpact({
        sentimentScore,
        coherence,
      }),
    };
  }

  async analyzeVoice(audioUrl: string): Promise<any> {
    // Simulate transcription
    const transcript =
      audioUrl.includes('.wav') || audioUrl.includes('.mp3')
        ? 'voice transcription placeholder'
        : 'unknown audio input';

    const textAnalysis = await this.analyzeText(transcript);

    const voiceResonanceScore = fakeVoiceResonance(audioUrl);

    return {
      textAnalysis,
      voiceAnalysis: { resonanceScore: voiceResonanceScore },
      combinedResonance: combineResonance(
        textAnalysis.resonanceScore,
        voiceResonanceScore
      ),
    };
  }

  async detectEmotionalState(content: string): Promise<string> {
    const analysis = await this.analyzeText(content);
    return inferEmotion(analysis);
  }

  async calculateResonanceImpact(content: string): Promise<number> {
    const analysis = await this.analyzeText(content);
    return calculateResonanceImpact(analysis);
  }

  async stabilizeContentResonance(content: string): Promise<string> {
    const analysis = await this.analyzeText(content);
    if (analysis.resonanceScore < 0.3) {
      return stabilizeContent(content);
    }
    return content;
  }
}
