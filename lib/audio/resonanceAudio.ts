// lib/audio/resonanceAudio.ts

/**
 * Lightweight Web Audio helper used for subtle resonance feedback.
 *
 * The sound is a short sine "ping" whose pitch is mapped to the supplied
 * resonance (0–1). When Web Audio is unavailable, this is a safe no-op.
 */

let audioContext: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;

  try {
    if (!audioContext) {
      const Ctor =
        (window as any).AudioContext ||
        (window as any).webkitAudioContext;
      if (!Ctor) {
        return null;
      }
      audioContext = new Ctor();
    }
    return audioContext;
  } catch (error) {
    console.warn('[resonanceAudio] Failed to create AudioContext', error);
    return null;
  }
}

/**
 * Play a very short tone whose frequency is proportional to the resonance value.
 *
 * @param resonance A number between 0 and 1. Values outside this range
 *                  are clamped.
 */
export function playResonanceSound(resonance: number): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  let r = Number.isFinite(resonance) ? resonance : 0.5;
  if (r < 0) r = 0;
  if (r > 1) r = 1;

  const duration = 0.15; // seconds
  const now = ctx.currentTime;

  const minFreq = 220;  // A3
  const maxFreq = 880;  // A5
  const freq = minFreq + (maxFreq - minFreq) * r;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = 'sine';
  osc.frequency.setValueAtTime(freq, now);

  gain.gain.setValueAtTime(0, now);
  gain.gain.linearRampToValueAtTime(0.15, now + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + duration + 0.05);
}
