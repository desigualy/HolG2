export interface ArchiveRecord<T = unknown> {
  id: string;
  createdAt: string;
  payload: T;
}

/**
 * In‑memory archive for edge/local usage. In production this should be
 * backed by durable storage; here we just provide a tiny abstraction.
 */
const memoryArchive = new Map<string, ArchiveRecord>();

export function addToArchive<T>(record: ArchiveRecord<T>): void {
  memoryArchive.set(record.id, record as ArchiveRecord);
}

export function getFromArchive<T = unknown>(id: string): ArchiveRecord<T> | undefined {
  return memoryArchive.get(id) as ArchiveRecord<T> | undefined;
}
