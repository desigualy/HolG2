// lib/utils/voiceHelpers.ts

/**
 * Simple transcript normalisation helper.
 * Collapses whitespace and trims edges.
 */
export function cleanTranscript(input: string): string {
  return input.replace(/\s+/g, ' ').trim();
}

/**
 * Check whether a transcript begins with a given wake word.
 * Comparison is case-insensitive and ignores leading/trailing whitespace.
 */
export function startsWithWakeWord(
  transcript: string,
  wakeWord: string,
): boolean {
  const normalised = transcript.toLowerCase().trim();
  return normalised.startsWith(wakeWord.toLowerCase());
}

/**
 * Calm, accessibility-aware notification helper.
 *
 * This is used by voice + offline helpers to surface gentle feedback like:
 * - "Opening home"
 * - "Gently checking your connection path"
 *
 * Behaviour:
 * - On the client, renders a small Tailwind-styled toast near the bottom.
 * - Auto-dismisses after a few seconds, stretched slightly by resonance.
 * - On the server or if DOM is unavailable, falls back to console.info.
 *
 * This is intentionally framework-agnostic (no React imports), so it can be
 * called from any client component without pulling in extra dependencies.
 */
export function triggerCalmNotification(
  message: string,
  resonance: number = 0.7,
): void {
  // Server / non-DOM environments – no-op except for a soft log.
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    // Keep this quiet but still visible during development
    console.info('[CalmNotification]', message);
    return;
  }

  const safeMessage = (message ?? '').toString().trim();
  if (!safeMessage) return;

  // Clamp resonance between 0 and 1
  const r = Number.isFinite(resonance) ? Math.max(0, Math.min(1, resonance)) : 0.7;

  const ROOT_ID = 'calm-notification-root';

  let root = document.getElementById(ROOT_ID);
  if (!root) {
    root = document.createElement('div');
    root.id = ROOT_ID;
    root.className =
      'fixed bottom-4 left-1/2 -translate-x-1/2 z-[9999] flex flex-col items-center gap-2 pointer-events-none';
    document.body.appendChild(root);
  }

  const toast = document.createElement('div');

  // Slight variation in tone based on resonance:
  // - Low resonance → more neutral styling
  // - High resonance → warmer / more affirmative styling
  const toneClass =
    r > 0.75
      ? 'bg-emerald-50 text-emerald-900 border-emerald-200'
      : r < 0.35
      ? 'bg-slate-50 text-slate-800 border-slate-200'
      : 'bg-sky-50 text-sky-900 border-sky-200';

  toast.className = [
    'pointer-events-auto',
    'rounded-xl px-4 py-2 shadow-lg border text-sm',
    'backdrop-blur',
    'max-w-xs',
    'flex items-center gap-2',
    'transition-all duration-300 ease-out',
    'opacity-0 translate-y-2',
    toneClass,
  ].join(' ');

  toast.textContent = safeMessage;

  // Optional subtle indicator dot
  const dot = document.createElement('span');
  dot.className =
    'inline-block w-2 h-2 rounded-full bg-emerald-500 animate-pulse flex-shrink-0';
  // Insert the dot before the text
  const textNode = toast.firstChild;
  if (textNode) {
    toast.insertBefore(dot, textNode);
  } else {
    toast.appendChild(dot);
  }

  root.appendChild(toast);

  // Force layout so the transition can run
  // eslint-disable-next-line @typescript-eslint/no-unused-expressions
  toast.offsetHeight; // read to trigger reflow

  toast.classList.remove('opacity-0', 'translate-y-2');
  toast.classList.add('opacity-100', 'translate-y-0');

  // Base duration 3s, extended slightly with resonance (3–5s window)
  const visibleMs = 3000 + Math.round(r * 2000);

  window.setTimeout(() => {
    toast.classList.remove('opacity-100', 'translate-y-0');
    toast.classList.add('opacity-0', 'translate-y-2');

    window.setTimeout(() => {
      try {
        toast.remove();
        if (root && root.children.length === 0) {
          root.remove();
        }
      } catch {
        // ignore DOM race conditions
      }
    }, 300);
  }, visibleMs);
}
