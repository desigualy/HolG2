import { cleanTranscript } from '../utils/voiceHelpers';

export interface VoiceSegment {
  id: string;
  text: string;
  startedAt: string;
  endedAt: string;
}

export function normaliseVoiceSegment(segment: VoiceSegment): VoiceSegment {
  return {
    ...segment,
    text: cleanTranscript(segment.text),
  };
}
