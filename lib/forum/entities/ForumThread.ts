export interface ForumThread {
  id: string;
  title: string;
  authorId: string;
  categoryId?: string;
  createdAt: string;
  updatedAt?: string;
  locked?: boolean;
}
