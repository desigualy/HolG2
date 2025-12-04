// lib/emotional.ts
import type { type_ModalityInput as ModalityInput, type_FusedInput as FusedInput } from '@/types/voice';

interface FuseModalitiesParams {
  soulprint: string;
  resonance: number;
  inputs: ModalityInput[];
  minConfidence?: number;
}

export const fuseModalities = async ({
  soulprint,
  resonance,
  inputs,
  minConfidence = 0.6,
}: FuseModalitiesParams): Promise<FusedInput> => {
  try {
    const safeResonance = Math.min(Math.max(resonance ?? 0.5, 0), 1);
    const usable = (inputs || []).filter((input: any) => {
      if (!input) return false;
      if (typeof input.content !== 'string') return false;
      return input.content.trim().length > 0;
    });

    if (usable.length === 0) throw new Error('No valid modalities provided for fusion');

    const voice = usable.find((i: any) => i.modality === 'voice');
    const text = usable.find((i: any) => i.modality === 'text');

    const rawVoiceConf = typeof (voice as any)?.confidence === 'number' ? (voice as any).confidence : 0;
    const rawTextConf = typeof (text as any)?.confidence === 'number' ? (text as any).confidence : 0.7;

    const voiceConfidence = Math.min(1, rawVoiceConf * (0.6 + safeResonance * 0.4));
    const textConfidence = Math.min(1, rawTextConf * (0.9 - safeResonance * 0.3));

    const candidates: { input: any; confidence: number }[] = [];

    if (voice && (voice as any).content?.trim().length > 0) {
      candidates.push({ input: voice, confidence: voiceConfidence });
    }

    if (text && (text as any).content?.trim().length > 0) {
      candidates.push({ input: text, confidence: textConfidence });
    }

    if (candidates.length === 0) throw new Error('No usable content found for fusion');

    candidates.sort((a, b) => b.confidence - a.confidence);
    const top = candidates[0];
    const second = candidates[1];

    let primaryModality: 'voice' | 'text' | 'mixed';
    let fusedContent = String(top.input.content ?? '');
    let finalConfidence = top.confidence;

    if (second && Math.abs(top.confidence - second.confidence) < 0.15 && second.input?.content) {
      primaryModality = 'mixed';
      const voiceText = String(voice?.content ?? '').trim();
      const textText = String(text?.content ?? '').trim();

      if (voiceText && textText && voiceText !== textText) {
        fusedContent = `${textText} ${voiceText}`.trim();
      } else {
        fusedContent = voiceText || textText || fusedContent;
      }

      finalConfidence = Math.max(voiceConfidence, textConfidence);
    } else {
      primaryModality = top.input.modality === 'voice' ? 'voice' : 'text';
    }

    const isConfident = finalConfidence >= minConfidence;

    return {
      content: fusedContent,
      primaryModality,
      confidence: finalConfidence,
      isConfident,
      confident: isConfident,
      timestamp: Date.now(),
      resonanceScore: safeResonance,
      soulprint,
      meta: {
        hasVoice: !!voice,
        hasText: !!text,
        voiceConfidence,
        textConfidence,
        rawInputs: usable,
      },
    } as FusedInput;
  } catch (error) {
    throw new Error('Input fusion currently unavailable', { cause: error as any });
  }
};

// ------------------------------
// Emotional Styling Engine
// ------------------------------

interface EmotionalStylingOptions {
  base: string;
  resonanceLevel?: number;
  theme?: 'light' | 'dark';
}

export function applyEmotionalStyling(
  emotionalState: string,
  options: EmotionalStylingOptions
): string {
  const { base, resonanceLevel = 0, theme = 'dark' } = options;

  let tone = '';
  const lvl = resonanceLevel;

  if (emotionalState === 'fragmenting' || emotionalState === 'disoriented') tone = ' text-red-400';
  else if (emotionalState === 'reintegrating' || emotionalState === 'calibrating') tone = ' text-amber-300';
  else if (emotionalState === 'recovered' || emotionalState === 'centered') tone = ' text-emerald-300';
  else if (emotionalState === 'signing' || emotionalState === 'awakening') tone = ' text-sky-300';
  else tone = theme === 'light' ? ' text-slate-700' : ' text-slate-200';

  if (lvl >= 70) tone += ' drop-shadow-sm';
  if (lvl >= 90) tone += ' animate-pulse';

  return `${base}${tone}`.trim();
}
