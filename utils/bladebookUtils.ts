// utils/bladebookUtils.ts

// Local structural type for BladeBook entries.
// This avoids depending on whether ../types/bladebook exports a value or a type.
export interface BladeBookEntry {
  id: string;
  title: string;
  content: string;
  emotionalState: string;
  tags: string[];
  createdAt: string;
  updatedAt?: string;
  resonanceScore?: number;
}

const BLADEBOOK_STORAGE_KEY = 'holidaygo_bladebook_v2';

function getStorage(): Storage | null {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') {
    return null;
  }
  return localStorage;
}

/**
 * Saves an entry to local storage
 */
export const saveEntryToStorage = (entry: BladeBookEntry): boolean => {
  const storage = getStorage();
  if (!storage) return false;

  try {
    const allEntries = getEntriesFromStorage();
    const existingIndex = allEntries.findIndex(e => e.id === entry.id);

    if (existingIndex >= 0) {
      allEntries[existingIndex] = entry;
    } else {
      allEntries.push(entry);
    }

    storage.setItem(BLADEBOOK_STORAGE_KEY, JSON.stringify(allEntries));
    return true;
  } catch (error) {
    console.error('Bladebook save failed', error);
    return false;
  }
};

/**
 * Retrieves all entries from local storage
 */
export const getEntriesFromStorage = (): BladeBookEntry[] => {
  const storage = getStorage();
  if (!storage) return [];

  try {
    const entriesJson = storage.getItem(BLADEBOOK_STORAGE_KEY);
    return entriesJson ? (JSON.parse(entriesJson) as BladeBookEntry[]) : [];
  } catch (error) {
    console.error('Bladebook retrieval failed', error);
    return [];
  }
};

/**
 * Deletes an entry from storage
 */
export const deleteEntryFromStorage = (entryId: string): boolean => {
  const storage = getStorage();
  if (!storage) return false;

  try {
    const allEntries = getEntriesFromStorage();
    const filteredEntries = allEntries.filter(entry => entry.id !== entryId);
    storage.setItem(BLADEBOOK_STORAGE_KEY, JSON.stringify(filteredEntries));
    return true;
  } catch (error) {
    console.error('Bladebook deletion failed', error);
    return false;
  }
};

/**
 * Generates a unique ID for new entries
 */
export const generateEntryId = (): string => {
  return `entry_${Date.now()}_${Math.floor(Math.random() * 10000)}`;
};

/**
 * Clears all BladeBook draft entries from local storage
 */
export const clearDrafts = (): void => {
  const storage = getStorage();
  if (!storage) return;

  Object.keys(storage).forEach(key => {
    if (key.startsWith('bladebook_draft_')) {
      storage.removeItem(key);
    }
  });
};
