// hooks/voice/useSpeechProcessing.ts
'use client';

import type { VoiceProcessingResult } from './useVoiceProcessing';
import { useVoiceProcessing } from './useVoiceProcessing';

/**
 * Backwards-compatible alias for useVoiceProcessing.
 *
 * Some parts of the app still import `useSpeechProcessing`, so we
 * simply delegate to the canonical `useVoiceProcessing` hook.
 */
export const useSpeechProcessing = (): VoiceProcessingResult & {
  processVoice: (input: string) => Promise<VoiceProcessingResult>;
} => {
  return useVoiceProcessing();
};

export default useSpeechProcessing;
