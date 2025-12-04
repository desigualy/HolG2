// services/voiceFirstService.ts

/**
 * Voice-first compatibility wrapper
 *
 * There are two entry points for the voice-first pipeline:
 * - `@/services/voice/voiceFirstService` (full implementation / singleton)
 * - `@/services/voiceFirstService`      (this file – thin alias)
 *
 * This wrapper keeps older imports working while delegating all logic to the
 * canonical implementation in services/voice/voiceFirstService.ts.
 */

export { voiceFirstService, processVoiceInput } from './services/voice/voiceFirstService';

// Re-export the result type under the compatibility alias used elsewhere.
// The underlying file currently defines VoiceProcessingResult structurally;
// we simply surface it here for callers that expect `type_VoiceProcessingResult`.
export type { VoiceProcessingResult as type_VoiceProcessingResult } from './services/voice/voiceFirstService';

export { default } from './services/voice/voiceFirstService';
