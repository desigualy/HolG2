export interface User {
  id: string;
  email: string;
  displayName?: string;
  createdAt: string;
  role?: 'user' | 'admin' | 'owner';
}
