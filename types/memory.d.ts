// types/memory.d.ts
export type MemoryData = Record<string, any>;

export interface MemoryMetadata {
  soulprint: string;
  key: string;
  created: number;
  lastAccessed: number;
  lastModified: number;
  ttl: number;
  size: number;
  resonanceScore?: number;
}