// hooks/forum/useForumData.ts

export interface ForumTopic {
  id: string;
  title: string;
  replyCount: number;
  lastActivity: Date | null;
}

export interface UseForumDataResult {
  topics: ForumTopic[];
  isLoading: boolean;
  error: Error | null;
}

/**
 * Minimal stub for Troll's forum data hook.
 * Returns empty list so UI can safely render.
 */
export function useForumData(): UseForumDataResult {
  return {
    topics: [],
    isLoading: false,
    error: null
  };
}

export default useForumData;
