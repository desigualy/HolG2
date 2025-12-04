export interface ForumPost {
  id: string;
  threadId: string;
  authorId: string;
  body: string;
  createdAt: string;
  updatedAt?: string;
  deletedAt?: string | null;
}
