// services/soulprint/journalService.ts

const JOURNAL_STORAGE_KEY = 'holidaygo_bladebook_journal_v1';

/**
 * Local structural type for the soulprint journal.
 * We only care about the top-level shape here.
 */
export interface SoulprintJournal {
  soulprintId: string;
  entries: unknown[]; // actual entry shape can evolve elsewhere
  createdAt: string;
  lastRestored: string;
}

/**
 * Attempts to restore corrupted or missing journal entries
 */
export const restoreSoulprintJournal = async (
  soulprintId: string
): Promise<boolean> => {
  try {
    // Step 1: Check local storage for backup
    const localData = typeof window !== 'undefined'
      ? localStorage.getItem(JOURNAL_STORAGE_KEY)
      : null;

    if (localData) {
      const parsed = JSON.parse(localData);
      if (parsed.soulprintId === soulprintId && isValidJournal(parsed)) {
        localStorage.setItem(JOURNAL_STORAGE_KEY, JSON.stringify(parsed));
        return true;
      }
    }

    // Step 2: Attempt API recovery
    const response = await fetch(`/api/journal/restore/${soulprintId}`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
    });

    if (response.ok) {
      const remoteData = await response.json();
      if (isValidJournal(remoteData)) {
        if (typeof window !== 'undefined') {
          localStorage.setItem(
            JOURNAL_STORAGE_KEY,
            JSON.stringify(remoteData)
          );
        }
        return true;
      }
    }

    // Step 3: Fallback to empty journal
    const emptyJournal = createEmptyJournal(soulprintId);
    if (typeof window !== 'undefined') {
      localStorage.setItem(
        JOURNAL_STORAGE_KEY,
        JSON.stringify(emptyJournal)
      );
    }
    return false;
  } catch (error) {
    console.error('Journal restoration failed', error);
    return false;
  }
};

/**
 * Creates an empty journal structure
 */
const createEmptyJournal = (soulprintId: string): SoulprintJournal => {
  const now = new Date().toISOString();
  return {
    soulprintId,
    entries: [],
    createdAt: now,
    lastRestored: now,
  };
};

/**
 * Validates journal structure
 */
const isValidJournal = (data: unknown): data is SoulprintJournal => {
  if (!data || typeof data !== 'object') return false;

  const j = data as Partial<SoulprintJournal>;
  return (
    typeof j.soulprintId === 'string' &&
    Array.isArray(j.entries) &&
    typeof j.createdAt === 'string'
  );
};

/**
 * Saves journal to local storage
 */
export const saveJournalToStorage = (journal: SoulprintJournal): boolean => {
  try {
    if (typeof window === 'undefined') return false;
    localStorage.setItem(JOURNAL_STORAGE_KEY, JSON.stringify(journal));
    return true;
  } catch (error) {
    console.error('Journal save failed', error);
    return false;
  }
};

/**
 * Loads journal from local storage
 */
export const loadJournalFromStorage = (): SoulprintJournal | null => {
  try {
    if (typeof window === 'undefined') return null;

    const journalData = localStorage.getItem(JOURNAL_STORAGE_KEY);
    if (!journalData) return null;

    const parsed = JSON.parse(journalData);
    return isValidJournal(parsed) ? parsed : null;
  } catch (error) {
    console.error('Journal load failed', error);
    return null;
  }
};
