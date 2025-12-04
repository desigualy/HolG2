import type { User } from './User';

/**
 * Minimal in‑memory user store abstraction.
 * Real implementation should be backed by a database.
 */
const users = new Map<string, User>();

export function saveUser(user: User): void {
  users.set(user.id, user);
}

export function findUserById(id: string): User | undefined {
  return users.get(id);
}
