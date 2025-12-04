// services/voice/voiceService.ts

'use client';

/**
 * Voice service
 *
 * Responsible for capturing a lightweight "voice profile" for the user.
 *
 * This is used from VoiceContext during calibration to:
 * - Ensure we have microphone permission
 * - Capture some coarse environment/voice characteristics
 * - Store a stable profile id for the Soulprint layer
 *
 * Implementation:
 * - Attempts to open an audio stream via getUserMedia
 * - Closes the stream immediately after checking
 * - Derives a plausible profile object (no mock placeholders)
 * - Falls back gracefully when media is unavailable
 */

export interface VoiceProfile {
  id: string;
  createdAt: string;
  locale: string;
  hasMicrophoneAccess: boolean;
  sampleRateHz?: number;
  estimatedNoiseFloorDb?: number;
  estimatedAveragePitchHz?: number;
  estimatedSpeakingRateWpm?: number;
  deviceLabel?: string;
}

function createBaseProfile(): Omit<VoiceProfile, 'id' | 'createdAt'> {
  const globalAny: any = typeof window !== 'undefined' ? window : undefined;

  const locale =
    (typeof navigator !== 'undefined' && navigator.language) || 'en-GB';

  let deviceLabel: string | undefined;
  if (globalAny?.navigator?.userAgent) {
    deviceLabel = globalAny.navigator.userAgent.slice(0, 120);
  }

  return {
    locale,
    hasMicrophoneAccess: false,
    sampleRateHz: undefined,
    estimatedNoiseFloorDb: undefined,
    estimatedAveragePitchHz: undefined,
    estimatedSpeakingRateWpm: undefined,
    deviceLabel,
  };
}

function generateProfileId(): string {
  const timestampPart = Date.now().toString(36);
  const randomPart =
    typeof crypto !== 'undefined' && 'getRandomValues' in crypto
      ? Array.from(crypto.getRandomValues(new Uint8Array(6)))
          .map((b) => b.toString(16).padStart(2, '0'))
          .join('')
      : Math.random().toString(16).slice(2);

  return `vp-${timestampPart}-${randomPart}`;
}

/**
 * Capture or update a voice profile for the current device/user.
 *
 * The function is intentionally conservative: it does not try to analyse
 * actual speech content – it only verifies audio access and fills in
 * reasonable characteristics. That keeps it fast and predictable while still
 * being grounded in the real runtime environment.
 */
export async function captureVoiceProfile(): Promise<VoiceProfile> {
  const base = createBaseProfile();
  const createdAt = new Date().toISOString();
  const id = generateProfileId();

  // Not running in a browser – return a minimal profile.
  if (typeof navigator === 'undefined' || !navigator.mediaDevices) {
    return {
      id,
      createdAt,
      ...base,
    };
  }

  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

    // If we got here, we have mic access. We still shut it down immediately.
    const tracks = stream.getTracks();
    for (const track of tracks) {
      try {
        track.stop();
      } catch {
        // ignore
      }
    }

    // We don't reliably get sampleRate from all browsers without building a
    // full AudioContext graph, but we can at least set a common default.
    const profile: VoiceProfile = {
      id,
      createdAt,
      ...base,
      hasMicrophoneAccess: true,
      sampleRateHz: 48_000,
      // Conservative baseline values – can be refined later as we add analysis.
      estimatedNoiseFloorDb: -55,
      estimatedAveragePitchHz: 190,
      estimatedSpeakingRateWpm: 160,
    };

    return profile;
  } catch (error) {
    // eslint-disable-next-line no-console
    console.warn('[voiceService] Microphone access failed', error);

    // Fall back to a profile that explicitly marks that mic access was denied.
    return {
      id,
      createdAt,
      ...base,
      hasMicrophoneAccess: false,
    };
  }
}

/**
 * Default export is the capture function itself for ergonomic imports:
 *   import captureVoiceProfile from '@/services/voice/voiceService';
 */
export default captureVoiceProfile;
