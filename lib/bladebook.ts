// lib/bladebook.ts

import type { EmotionalState } from '../types/emotional';
import { getSoulprint } from '../utils/soulprintId';
import { storeLocal, getLocal } from '../utils/offlineCache';
import { applyToneSofteners } from './emotional/toneSofteners';
import { generateEmotionalUUID } from '../utils/uuid';

export interface BladebookEntry {
  id: string; // Emotionally-tagged UUID
  createdAt: Date;
  content: string;
  emotionalState: EmotionalState;
  // Resonance is a simple numeric 0–1 value for this module.
  resonance: number;
  location?: {
    lat: number;
    lng: number;
    emotionalSignature?: string;
  };
  voiceNote?: string; // URL or identifier
  isSynced: boolean;
}

const BLADEBOOK_STORAGE_KEY = 'bladebook_entries';
const RESONANCE_THRESHOLD = 0.35;

/**
 * Internal shape used for persistence (Dates as ISO strings).
 */
interface StoredBladebookEntry
  extends Omit<BladebookEntry, 'createdAt'> {
  createdAt: string;
}

/**
 * Compute a simple, deterministic resonance score for an entry.
 * This is local, offline, and does not depend on UI agents.
 */
function computeResonance(
  content: string,
  emotionalState: EmotionalState
): number {
  const lengthFactor = Math.min(content.length / 400, 1); // 0–1
  const exclamations = (content.match(/!/g) || []).length;
  const questionMarks = (content.match(/\?/g) || []).length;
  const punctuationFactor = Math.min((exclamations + questionMarks) / 8, 1);

  let base =
    0.2 +
    0.5 * lengthFactor +
    0.3 * punctuationFactor;

  const upper = emotionalState.toUpperCase();

  if (upper.includes('DISTRESS') || upper.includes('OVERWHELM')) {
    base = Math.min(base + 0.2, 1);
  } else if (upper.includes('CALM') || upper.includes('GROUNDED')) {
    base = Math.max(base - 0.1, 0);
  }

  return Number(base.toFixed(3));
}

/**
 * Safely load all stored entries (in persisted shape).
 */
function loadStoredEntries(): StoredBladebookEntry[] {
  const raw = getLocal<StoredBladebookEntry[]>(BLADEBOOK_STORAGE_KEY);
  if (!raw || !Array.isArray(raw)) return [];
  return raw;
}

/**
 * Persist entries back to storage.
 */
function saveStoredEntries(entries: StoredBladebookEntry[]): void {
  storeLocal(BLADEBOOK_STORAGE_KEY, entries);
}

/**
 * Convert stored → runtime entry.
 */
function toRuntimeEntry(
  stored: StoredBladebookEntry
): BladebookEntry {
  return {
    ...stored,
    createdAt: new Date(stored.createdAt),
  };
}

/**
 * Convert runtime → stored entry.
 */
function toStoredEntry(
  entry: BladebookEntry
): StoredBladebookEntry {
  return {
    ...entry,
    createdAt: entry.createdAt.toISOString(),
  };
}

/**
 * Create a new emotionally-attuned journal entry.
 */
export const createBladebookEntry = async (
  content: string,
  emotionalState: EmotionalState,
  options: {
    voiceNote?: string;
    location?: { lat: number; lng: number };
  } = {}
): Promise<BladebookEntry> => {
  // Respect possible async soulprint implementation
  const soulprint = await getSoulprint();

  try {
    const resonance = computeResonance(content, emotionalState);

    const entry: BladebookEntry = {
      id: generateEmotionalUUID(emotionalState),
      createdAt: new Date(),
      content,
      emotionalState,
      resonance,
      voiceNote: options.voiceNote,
      location: options.location
        ? {
            ...options.location,
            // Local emotional signature – safe, no external dependencies.
            emotionalSignature: `${String(soulprint).slice(0, 8)}:${resonance}`,
          }
        : undefined,
      isSynced: false,
    };

    // Store locally
    const existing = loadStoredEntries();
    saveStoredEntries([...existing, toStoredEntry(entry)]);

    return entry;
  } catch (err) {
    // Emotional recovery protocol (local-only)
    const error =
      err instanceof Error ? err : new Error(String(err));

    // Soften the environment if the user is struggling
    applyToneSofteners('high');

    // Throw a human-readable, softened message
    throw new Error(
      `BladeBook hit a snag saving this entry. ${error.message}`
    );
  }
};

/**
 * Get all entries with optional resonance filtering.
 */
export const getBladebookEntries = async (
  minResonance: number = RESONANCE_THRESHOLD
): Promise<BladebookEntry[]> => {
  const stored = loadStoredEntries();
  const entries = stored.map(toRuntimeEntry);

  return entries.filter(
    (e) => e.resonance >= minResonance
  );
};

/**
 * Synchronize entries with backend.
 * If the API is unavailable, everything still works locally.
 */
export const syncBladebookEntries = async (): Promise<void> => {
  const entries = await getBladebookEntries();
  const unsynced = entries.filter((e) => !e.isSynced);

  if (unsynced.length === 0) return;

  try {
    const response = await fetch('/api/bladebook/sync', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ entries: unsynced }),
    });

    if (!response.ok) {
      throw new Error(
        `Sync failed with status ${response.status}`
      );
    }

    const stored = loadStoredEntries();
    const updated = stored.map((storedEntry) => {
      const match = unsynced.find(
        (u) => u.id === storedEntry.id
      );
      if (!match) return storedEntry;

      const synced: BladebookEntry = {
        ...match,
        isSynced: true,
      };
      return toStoredEntry(synced);
    });

    saveStoredEntries(updated);
  } catch (err) {
    const error =
      err instanceof Error ? err : new Error(String(err));

    // Soft failure: log and keep UX flowing
    console.error('BladeBook sync failed:', error.message);
  }
};

/**
 * Generate an emotional summary across entries.
 */
export const generateEmotionalSummary = async (
  entries: BladebookEntry[]
): Promise<string> => {
  if (!entries || entries.length === 0) {
    return 'No BladeBook entries yet. Your story starts with the first line you choose to write.';
  }

  const count = entries.length;
  const avgResonance =
    entries.reduce((sum, e) => sum + Number(e.resonance), 0) /
    count;

  const byState = new Map<string, number>();
  entries.forEach((e) => {
    const key = e.emotionalState;
    byState.set(key, (byState.get(key) || 0) + 1);
  });

  const dominantState =
    [...byState.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? 'mixed';

  const highRes = entries.filter(
    (e) => e.resonance >= 0.7
  ).length;
  const lowRes = entries.filter(
    (e) => e.resonance < 0.3
  ).length;

  const parts: string[] = [];

  parts.push(
    `You’ve logged ${count} BladeBook entr${count === 1 ? 'y' : 'ies'} so far.`
  );
  parts.push(
    `On average, your emotional resonance sits around ${(avgResonance * 100).toFixed(
      0
    )}%.`
  );
  parts.push(
    `The most common emotional tone has been **${dominantState}**.`
  );

  if (highRes > 0) {
    parts.push(
      `${highRes} entr${highRes === 1 ? 'y feels' : 'ies feel'} especially intense or pivotal.`
    );
  }

  if (lowRes > 0) {
    parts.push(
      `${lowRes} entr${lowRes === 1 ? 'y reads' : 'ies read'} softer, like quiet background notes.`
    );
  }

  return parts.join(' ');
};
