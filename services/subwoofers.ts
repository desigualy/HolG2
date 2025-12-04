// services/subwoofers.ts

// Subwoofers service
//
// This is the low-frequency / haptic “oomph” layer for the system.
// It is designed so UI or ritual flows can trigger a physical/sonic pulse
// without caring whether the device supports vibration or Web Audio.
//
// Implementation strategy:
// - On capable browsers: try navigator.vibrate and a short Web Audio tone
// - On non-browser / Edge runtimes: just log the event
// - Maintain an in-memory log of all pulses for diagnostics

export type SubwooferEventKind =
  | 'booking-cancelled'
  | 'wake-seal'
  | 'error'
  | 'success'
  | 'heartbeat'
  | string;

export interface SubwooferPulseOptions {
  event?: SubwooferEventKind;
  intensity?: number; // 0–1, default 0.5
  pattern?: number[]; // custom vibration pattern if provided
  durationMs?: number; // tone duration
}

export interface SubwooferPulseRecord {
  id: string;
  event: SubwooferEventKind;
  intensity: number;
  pattern: number[];
  durationMs: number;
  createdAt: string;
  delivered: boolean;
}

const pulseLog: SubwooferPulseRecord[] = [];
let pulseIdCounter = 0;

function generatePulseId(): string {
  pulseIdCounter += 1;
  return `sub-${Date.now().toString(36)}-${pulseIdCounter.toString(36)}`;
}

function normaliseIntensity(raw?: number): number {
  if (typeof raw !== 'number' || Number.isNaN(raw)) return 0.5;
  return Math.max(0, Math.min(1, raw));
}

function buildPattern(intensity: number, custom?: number[]): number[] {
  if (Array.isArray(custom) && custom.length > 0) {
    return custom;
  }

  // Simple default pattern: a couple of short pulses scaled by intensity
  const base = 40 + Math.round(intensity * 80); // 40–120ms
  return [base, base / 2, base, base / 2];
}

function computeDurationMs(intensity: number, override?: number): number {
  if (typeof override === 'number' && override > 0) {
    return override;
  }

  // 80–400ms depending on intensity
  return 80 + Math.round(intensity * 320);
}

/**
 * Trigger a subwoofer / haptic pulse.
 *
 * This function is safe to call from both client and server code:
 * - On the server/edge it only logs the pulse
 * - On the client it tries to vibrate and play a short low-frequency tone
 */
export async function triggerSubwoofers(
  options: SubwooferPulseOptions = {}
): Promise<void> {
  const intensity = normaliseIntensity(options.intensity);
  const pattern = buildPattern(intensity, options.pattern);
  const durationMs = computeDurationMs(intensity, options.durationMs);

  const record: SubwooferPulseRecord = {
    id: generatePulseId(),
    event: options.event ?? 'heartbeat',
    intensity,
    pattern,
    durationMs,
    createdAt: new Date().toISOString(),
    delivered: false,
  };

  pulseLog.push(record);

  // Try browser-native haptics + audio where available
  try {
    if (typeof globalThis !== 'undefined') {
      const g: any = globalThis as any;

      // Vibration where supported
      const nav = g.navigator;
      if (nav && typeof nav.vibrate === 'function') {
        nav.vibrate(pattern);
      }

      // Short low-frequency tone via Web Audio (best-effort)
      const AudioCtx = g.AudioContext || g.webkitAudioContext;
      if (AudioCtx) {
        const ctx = new AudioCtx();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.value = 60 + intensity * 40; // 60–100Hz-ish
        gain.gain.value = 0.2 + intensity * 0.4; // keep it gentle

        osc.connect(gain);
        gain.connect(ctx.destination);

        const now = ctx.currentTime;
        const durationSec = durationMs / 1000;

        osc.start(now);
        osc.stop(now + durationSec);

        // Clean up context after the tone
        setTimeout(() => {
          try {
            ctx.close();
          } catch {
            // ignore
          }
        }, durationMs + 250);
      }
    }

    record.delivered = true;
  } catch (error) {
    // eslint-disable-next-line no-console
    console.warn('[subwoofers] Failed to deliver pulse', {
      id: record.id,
      error,
    });
    record.delivered = false;
  }

  // Log every pulse for visibility on server / dev tools
  // eslint-disable-next-line no-console
  console.info('[subwoofers] Pulse', {
    id: record.id,
    event: record.event,
    intensity: record.intensity,
    delivered: record.delivered,
  });
}

/**
 * Read-only snapshot of pulse history.
 */
export function getSubwooferLog(): SubwooferPulseRecord[] {
  return [...pulseLog];
}

/**
 * Clear the in-memory pulse log.
 */
export function clearSubwooferLog(): void {
  pulseLog.length = 0;
}

// Default export bundle
const SubwoofersService = {
  triggerSubwoofers,
  getSubwooferLog,
  clearSubwooferLog,
};

export default SubwoofersService;
